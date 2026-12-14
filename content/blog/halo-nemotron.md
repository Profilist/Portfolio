---
title: Training Nemotron 3.5 Lightning 4.26x faster on Halo
caption: From 9k to 38k tokens/s per GPU on 8x B200
date: 2026-12-13
cover: figures/cover.png
coverAlt: Tokens/s per GPU on 8x B200 at each of the 11 benchmark points, base as a hollow ring and ours as a blue dot. Ours is 3.57x to 5.58x faster, reaching about 52k tokens/s per GPU at the largest batches against the base's 11k to 12k.
coverCaption: Speedup over the base at each of the 11 benchmark points.
preview: figures/preview.png
links: [GitHub | https://github.com/Profilist/halo/tree/opt-nemotron, Modal jobs | https://github.com/Profilist/halo-nemotron-modal, Trajectories | https://huggingface.co/datasets/LarrisX/halo-nemotron-trajectories]
draft: false
---
## Summary

[Halo](https://github.com/whitecircle/halo) is an open-source post-training framework built by White Circle for training large language and multimodal models. 

For its recent [competition](https://whitecircle.com/halo/competition), I optimized NVIDIA's Nemotron 3.5 Lightning's SFT to train **4.26x** faster on Halo, from 8,996 to 38,326 tokens/s per GPU on 8x B200. This came from 4 main places:

1. Custom Mamba-2 kernels in Triton and Gluon
2. Faster MoE routing and communication
3. CUDA graphs to cut kernel launch overhead
4. Less recomputation using idle GPU memory

On larger inputs, the MoE and Mamba projections also run in MXFP8, while every loss check in the benchmark kit passes - mean loss stays within 0.23% of the base. Separately, I also made startup **1.25x** faster and data processing + tokenization **3–4x** faster.

## Nemotron 3.5 Lightning

I was always interested in Nemotron's unique architecture and this was the perfect time to go deeper. [Nemotron 3.5 Lightning](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16) is NVIDIA's 30B hybrid model (3B params active per token) with 52 layers: 23 Mamba-2, 23 MoE and only 6 attention.

<!-- figure:arch -->

Mamba-2 is especially interesting. We've become accustomed to attention, where every token is compared with every other token, but Mamba-2 processes the sequence in chunks and carries a fixed-size state between them, so it scales O(N) instead of O(N²). However, this state can't remember every token, which is why grouped-query attention appears in 6 layers to look back precisely.

The rest (and majority) of the weights are in MoE layers, where each token uses 6 of 128 small experts plus one shared expert. Halo splits the experts across GPUs and shards everything else with Fully Sharded Data Parallel (FSDP).

Coincidentally, NVIDIA actually announced Nemotron 4 on the first day of the competition, and it reportedly switches from Mamba-2 to a DeltaNet variant, which goes to show how quickly architecture evolves.

Each step, while Mamba-2 updates its state by slightly fading its memory then adding new info on top, DeltaNet first checks what's stored for a key then overwrites it. This makes it better at precise recall, while Mamba-2's simpler update is cheaper to train. Also note that its successor, Mamba-3, came out in 2026 and shifts the focus to inference, with richer state updates that decode faster.

## Finding the bottlenecks

I started by looking at [Halo's own profile](https://github.com/whitecircle/halo/blob/db5cca3f2f529557a50dc9c76d116469dfbbdb32/agent-docs/models/nemotron-h.md) of the base for one forward + backward pass at 8k tokens/GPU - **58%** of the time goes to Mamba-2 layers, **36%** to the MoE, and **6%** to attention and LM head.

The heaviest load, the Mamba-2 scan, ran in PyTorch with FP32, using one kernel per op. This stood out as a clear gap, especially since Halo already ran Qwen3.5's linear attention (also a chunked recurrence) on optimized kernels from Flash Linear Attention. Every block was also recomputed in the backward pass so this scan ran twice per step, doubling both its compute and the launch overhead of its many small kernels.

<!-- figure:base-mamba-share -->

Next in the MoE layers, before *every* dispatch, the GPU stalled while the CPU read token counts back from the GPU. The shared expert had to wait for the full combine to finish before starting. The recompute also reran the router and the expert GEMMs.

<!-- figure:base-moe-share -->

Attention and the LM head already ran on FlashAttention-4 and a fused CE loss, so there seemed to be little to gain. One small inefficiency was the LM head scoring every row even if it didn't have labels.

## Method

### Mamba-2 kernels

<!-- figure:method-mamba -->

I replaced the FP32 PyTorch scan, the causal conv before it, and the gated RMSNorm after it with fused Triton kernels. Triton is a Python language for writing efficient GPU kernels, and the new kernels beat the base with

- **Fusion:** the scan's ops run in one kernel and keep intermediate results on-chip (instead of writing each one to memory for the next op)
- **Precision:** the matmuls run on BF16 tensor cores with FP32 accumulation (instead of all running in FP32)

The scan ends up 1.9x faster than Flash Linear Attention's:

<!-- figure:m-mamba-scan -->

Each kernel does as much work as possible while fitting on-chip. The forward runs in 5 stages, and the backward with max 2 matmuls each, the most that fit (and avoiding [known Triton compiler bugs](https://github.com/triton-lang/triton/issues/9433)). Bigger also isn't always faster, processing all 8 heads at once ran 2x slower since it needed space to hold all of them.

<!-- figure:m-unroll -->

On Blackwell GPUs, I went further with custom kernels in Gluon, a lower-level layer of Triton that gives us control over its compiler. These kernels are

- **Persistent:** resident thread blocks loop over all the work (instead of launching a new block per tile)
- **Warp-specialized:** some threads load the next tile while others compute the current one, keeping the tensor cores busy

For example, the causal conv runs faster in Gluon than in Triton:

<!-- figure:m-gluon-conv -->

The scan's outputs are also saved from the first pass, so the recompute no longer reruns it.

<!-- figure:m-scan-kept -->

### MoE and expert parallelism

<!-- figure:method-moe -->

Each token goes to 6 of 128 experts spread across the 8 GPUs, so every layer sends tokens to their experts (dispatch) and brings the results back (combine). I sped this up in 4 places:

- **Routing:** in [the router's casts, GEMM and 8 small ops](#note:router-ops), I replaced the FP32 casts with a BF16 GEMM that returns FP32, and fused the bias add and top-6 into one kernel
- **No host sync:** the receive buffers are sized for the worst case (up to 8k tokens per GPU), so the GPU doesn't wait for the CPU before each dispatch

<!-- figure:m-moe-sync -->

- **Expert compute:** [quack](https://github.com/Dao-AILab/quack)'s grouped GEMMs with relu² fused in (instead of torch's grouped GEMMs and separate activation kernels)

<!-- figure:m-moe-experts -->

- **Overlap:** the shared expert and the expert weight gradients run during the dispatch and combine (instead of after them)

<!-- figure:m-moe-overlap -->

Experts are also placed across GPUs by how often step 1 routed to them. This spreads the busiest experts out so load is balanced across GPUs, which matters because every dispatch and combine waits for the slowest GPU.

### MXFP8

<!-- figure:method-mxfp8 -->

On larger inputs, [several matmuls](#note:mxfp8-ops) and the dispatch switch to MXFP8 precision, which stores 8-bit values with one shared scale per 32 values. That

- **Halves the bytes** sent between GPUs in the dispatch
- **Runs matmuls on the FP8 tensor cores**, which are faster than the BF16 ones

<!-- figure:m-mx-mamba -->

Each path only switches on above a token threshold, where it saves more time than quantizing takes. Below it, MXFP8 is actually slower:

<!-- figure:m-mx-threshold -->

<!-- figure:method-mxfp8-points -->

Weight gradients, the LM head, and the first and last layers of the Mamba projections and shared experts stay in BF16. These are where rounding hurts most: weight gradients feed directly into the weight update, the LM head's outputs directly into the loss, and the first and last layers are where errors enter and leave the model.

### CUDA graphs and activation checkpointing

<!-- figure:method-graphs -->

Short sequences were bound by kernel launches, not GPU compute, so I record each block's kernels once as a CUDA graph and replay them with a single launch. Graphs are per block so FSDP's weight gathers still run, and a block that can't be captured falls back on its own without affecting the rest of the step. A graphed block also skips the recompute, keeping its activations from the forward (instead of rerunning it in the backward).

<!-- figure:m-graphs-moe -->

Graphs stop at 8k tokens, where their buffers and saved activations get too big. For longer sequences, the 2nd training step measures each layer's memory and recompute time, then picks which layers keep their activations in the spare memory:

- **Budget:** the memory left after the 2nd step's peak (with a 10% safety margin)
- **Order:** the layers that save the most recompute time per byte are kept first
- **Safety:** if a later step comes within 5% of the GPU's memory, every layer goes back to recomputing

<!-- figure:method-plan -->

### FSDP, optimizer and host work

<!-- figure:method-fsdp -->

At the end of each step, the optimizer and the host were stalling the GPU. I fixed 3 things:

- **Optimizer:** a faster AdamW kernel, with the expert gradient divide folded in (instead of a separate pass over every expert gradient)
- **All-gathers:** the next forward's weight all-gathers start during the optimizer step (instead of after it)

<!-- figure:m-fsdp-gather -->

- **Host stalls:** step metrics are read on a side stream (instead of blocking the main one), and Python's garbage collector is frozen after the 2nd step (instead of pausing at random, which made the other GPUs wait)

<!-- figure:m-fsdp-reads -->

The LM head also only scores labelled rows now. About a quarter of the tokens have no labels, so this cut the loss's forward and backward from 54.7 to 44.5 ms at 32k tokens per GPU.

### Launch

<!-- figure:method-launch -->

I also made startup 1.25x faster, from 98.8 to 79.2 s to the end of the first step:

- **Parallel compile:** each GPU compiles part of the kernels at load, with the longest ones handed out first, which cut the slowest GPU's compile from at least 43 s to about 15 s
- **DeepEP precompiled:** DeepEP's kernels compile at load too (instead of during step 1)

<!-- figure:m-launch-precompile -->

### Data prep

<!-- figure:method-dataprep -->

Halo prepares text with 16 worker processes, each using the Hugging Face tokenizer and writing cache files to disk. I changed it to run in 1 process:

- **Rust tokenizer:** [gigatoken](https://github.com/marcelroed/gigatoken)'s encoder reads straight from the Parquet columns on threads
- **No disk round trip:** packing happens in memory (instead of through cache files)

<!-- figure:m-prep-dp -->

<!-- figure:m-prep-tok -->

I checked the token IDs against the Hugging Face tokenizer on 100k rows across 11 tokenizers, and they all matched. If they ever don't, it falls back to the old path.

## Results

### Training speed

<!-- figure:results-points -->

Across all 11 benchmark points, Nemotron 3.5 Lightning trains an average of **4.26x** faster (geometric mean), ranging from 3.57x to 5.58x. At the largest batch that fits for lengths up to 16k, it's 4.3–4.5x faster. I found that:

- **Short sequences gain the most:** the base's step time barely changes from 1k to 2k tokens (383 to 386 ms), even though the GPU work doubles. The bottleneck is kernel launches, which CUDA graphs mostly remove
- **Mid-length sequences gain the least:** the base's step time grows significantly from 4k to 8k tokens (446 to 764 ms), so launches matter less, but most MXFP8 paths only turn on from 16k

More detailed numbers for each point (step times, memory, loss, launch and H100) are in [Appendix A](#a-detailed-results).

### Correctness

These changes pass every benchmark check against the base:

1. **Same data + same order**: every batch matches the base's exactly (checked by hash)
2. **Same loss**: step 1's loss is within 0.19% of the base's (1% allowed) and every later step stays inside its band at every point. The kit skips its mean loss check at 1 launch, so I computed it per launch: at most +0.23% (16k × 1), under half of the 0.5% the check allows (per point in [Appendix A](#a-detailed-results))
3. **Same updates**: the optimizer updates the same 378 parameter tensors as the base on every step

In fact, most changes produce bit-identical results to the base, the others only slightly round differently (adding numbers in a different order), use BF16 matmul inputs, or use MXFP8, all within the loss checks (see [Appendix C](#c-full-disclosure)).

I also didn't edit the benchmark kit, model configs, data or dependencies. If one of my kernels fails to build on a different GPU, Halo falls back to the original code path with a warning instead of failing. The final run had no unexpected fallbacks.

### Memory

Ours uses more memory at every point, from 10 GiB to 62 GiB more, since I intentionally use idle memory to save time:

- **Up to 8k tokens:** CUDA graphs keep their activations, and the sync-free dispatch reserves its buffers up front
- **From 16k tokens and up:** activation checkpointing keeps activations until 10% of the GPU's memory is left

<!-- figure:results-memory-chart -->

Every point still runs at the same batch size as the base.

### Data prep

On 16 CPUs:

- **Data processing:** 3.15x faster (3,486 → 10,990 rows/s)
- **Tokenization:** 4.09x faster (3.92M → 16.03M tokens/s)
- **CPU use:** about 10% of the CPUs on average (instead of about 70%), since it runs in 1 process instead of 16

### Launch

With warm caches, ours starts faster at every point:

- **To the end of step 1:** 1.25x faster (98.8 → 79.2 s median)
- **To the timed steps:** 1.24x faster (112.8 → 90.8 s median)

From a cold start with every cache empty, ours takes 144 s to reach step 1 at 1k × 1 and 132 s at 8k × 6, about twice as long as a warm start in the same container. The extra compile time stays before the timed steps, which ran as fast as after a warm start.

## Modularity

Most of this work applies beyond Nemotron 3.5 Lightning and B200 GPUs.

First, for other models, much of my speedup doesn't depend on the architecture. This includes the CUDA graphs, adaptive activation checkpointing, FSDP and optimizer changes, faster launch, and text prep optimizations. The MoE changes also live in Halo's shared expert parallel layer, so other MoE models go through the same code.

Second, on other GPUs like 8x H100, the same training code is **2.28–2.52x** faster than the base, using the Triton kernels instead of the Blackwell-specific Gluon and MXFP8 paths. On B300, every Triton + Gluon kernel and expert GEMM compiles cleanly, although I didn't have compute to time it. Each change also picks its settings from the GPU it runs on, like the MoE dispatch, which sizes its buffers to the memory available.

Finally, every change follows the convention of having a `HALO_*` switch and is documented in Halo's config reference, so each one can be turned off on its own.

## What didn't work

There were a few ideas that looked promising but didn't work out:

1. **FP4**: its error in the forward pass would use almost all of the loss budget on its own (NVFP4's matmul error is 3.6x MXFP8's)
2. **Cheaper optimizer updates**: 8-bit AdamW moments and a lazy expert update both cut memory traffic, but made short steps slower (−5.5% and −2.9% at 1k × 1)
3. **Interleaving MoE blocks**: I tried overlapping one block's communication with the next block's compute. With my default settings it was slower, and it only helped with a CUDA setting that hurt other parts of the step
4. **More MXFP8**: Turning it on earlier for the experts (from 2,048 rows instead of 4,096) was 5.1% slower at 8k × 1, and MXFP8 on the LM head's input gradient used too much of the loss margin

The more detailed list is in [Appendix C](#c-full-disclosure).

## Limitations

Due to limited compute, the final result is 1 launch per side on 8x B200 (as the organizers allowed), so there's no noise margin. An earlier full run on a slightly older commit measured 4.24x, within 0.5% of the final. The kit's mean loss check also doesn't run at 1 launch a side, so I computed each launch's mean loss myself.

The biggest tradeoff with my optimizations is memory (see Results). Our peak is higher than the base's at every point, which is intentional since CUDA graphs and avoiding recomputation use idle memory to save time. Everything still fits on B200, but on an 80 GB H100 the 8k × 1 point gets close to the limit and runs about 8% slower once the recomputation plan backs off.

The fastest kernels (Gluon) and all MXFP8 paths need Blackwell GPUs. Hopper GPUs fall back to the Triton kernels and other GPUs to PyTorch. I only ran the benchmarks on B200 and H100, so H200 and B300 were only tested for compilation.

## How I worked

My compute budget was small, so I stayed in the loop for most decisions.

I used a small research team of cloud agents, with Claude Code in Blob (a custom harness by [Action](https://action.so)) being my main session, connected to Modal for GPU measurements. I ran separate sessions in [Lor](https://mirendil.com/lor/) and [Qualia](https://quadrillion.ai/qualia), each on its own compute, to probe deeper in different directions. I found these independent iterations to be very helpful to avoid convergence on the same ideas.

My guiding principles were to

1. Debate before code, so agents could explore ambitious directions but catch wrong assumptions before spending compute
2. Have an independent review on each merged change by a separate model (Claude Code + Opus 5.5 against Pi + Gemini Neon)
3. Parallelize ideas as much as possible, and do deep sweeps for research papers, X posts, and articles
4. Get the most value out of compute, batching many experiments only tested on 1-2 GPUs together before a Modal run on a full node, each with a budget and a watcher

<!-- figure:agents -->

## Platforms used

<!-- figure:team-lead -->

I used Modal for basically every GPU measurement, including the final scored run, the ablation sweeps, profiles, experiments, and the CPU text prep rows. I chose Modal because it gave me full 8x B200 nodes on demand with Halo's own public images, so every number came from the same environment the judges rerun in, and was also very easy to set up with my harness to launch and monitor jobs.

Each job ran as a detached Modal function that fit up to 114 benchmark launches into one 8x B200 container. Every launch saved straight to a shared Volume, so a restart picked up where it stopped, and a [watcher](https://github.com/Profilist/halo-nemotron-modal/blob/main/final-run/watch.py) shut the app down before it went over budget. Over 363 apps and nearly 300 benchmark launches, this let my agents run sweeps overnight with no one watching, from H100 checks to cold starts with every compile cache empty.

The Modal jobs behind every GPU number here are public in [Profilist/halo-nemotron-modal](https://github.com/Profilist/halo-nemotron-modal).

NVIDIA Brev ran my first 8x H100 check on Dec 8 with the credits given.

Hugging Face Spaces hosts [the original writeup](https://huggingface.co/spaces/LarrisX/halo-nemotron-lightning), and the model and dataset come from the Hub.

<!-- figure:platforms -->

## Appendix

### A. Detailed results

All base measurements are from Halo at commit `db5cca3f`.

#### Step times

<!-- figure:results-steps -->

#### Memory

<!-- figure:results-memory -->

#### Loss

<!-- figure:results-loss -->

#### Data prep

<!-- figure:results-cpu -->

#### Launch

<!-- figure:launch-warm -->

<!-- figure:launch-cold -->

#### H100

<!-- figure:results-h100 -->

### B. Ablations

Informal reference of each optimization's impact - each gain is measured on top of every other change, not against the base. Most rows are one launch due to compute constraints, but repeated launches varied by under 1%, except at 1k × 1, where they varied by up to 2.7%.

<!-- figure:ablation -->

### C. Full disclosure

Every change from the base falls into one of 4 groups:

- **Bit-identical:** CUDA graphs, sync-free dispatch, fused top-k, unpadded dispatch, the LM head on labelled rows, FSDP2 prefetch and optimizer overlap, DeepEP precompile, and fast text prep
- **Rounds differently** (adds numbers in a different order, no lower precision): the grouped GEMMs, the router's backward, the block pre-norm kernel, FSDP2 unit regrouping, expert placement, and the vocab-parallel embedding
- **BF16 matmul inputs instead of FP32:** the Mamba-2 kernels and the strict-sum Mamba-2 backward
- **Lower precision:** the MXFP8 paths below

The full list of every difference from the base is in [DISCLOSURE.md](https://github.com/Profilist/halo/blob/opt-nemotron/competition/DISCLOSURE.md).

I didn't change the benchmark kit, the SFT script, any configs or data, the dependencies or the image.

#### MXFP8 paths

| Path | Turns on from | Off switch |
|---|---|---|
| Expert FFN up, down and input-gradient GEMMs | 4,096 rows per expert | `HALO_EP_QUACK_EXPERT_FFN_MXFP8=0` |
| DeepEP forward dispatch | 16,384 tokens per GPU | `HALO_EP_MXFP8_DISPATCH=0` |
| DeepEP backward dispatch | When the forward dispatch uses MXFP8 | `HALO_EP_MXFP8_BACKWARD_DISPATCH=0` |
| Mamba in and out projections, forward and input gradient | 8,192 tokens per GPU | `HALO_MAMBA_MXFP8_PROJECTIONS=0` |
| Shared experts, forward and input gradient | 16,384 tokens per GPU | `HALO_SHARED_EXPERT_MXFP8=0` |
| Attention and MLP input gradients | 4,096 tokens per GPU | `HALO_ATTENTION_MXFP8_PROJECTIONS=0`, `HALO_MLP_MXFP8_PROJECTIONS=0` |

### D. How to reproduce

Everything runs from a clean checkout in Halo's `blackwell-1.3.0` image, on one 8x B200 node.

#### Get the code

```bash
git clone https://github.com/Profilist/halo && cd halo
git checkout ced0053da4214fd1cd53f53670bfea64148ef22f
```

#### One point

```bash
python scripts/benchmarks/reference/compare.py measure nemotron-3.5-lightning-sft-ep8 --point 8192x1
```

For the base, check out `db5cca3f` and run the same line with its own `--root`:

```bash
git checkout db5cca3f2f529557a50dc9c76d116469dfbbdb32
python scripts/benchmarks/reference/compare.py measure nemotron-3.5-lightning-sft-ep8 --point 8192x1 --root <base root>
```

Both end with a `REFERENCE_RESULT` line and the same batch digest, so both sides trained on the same batches.

#### The scored result

The final result uses the organizers' `relaxed_repeats.py` from Halo's `competition` branch, saved outside the checkout:

```bash
git fetch https://github.com/whitecircle/halo competition
git show f46dfdbb:competition/relaxed_repeats.py > /scratch/relaxed_repeats.py
sysctl -w net.ipv4.ip_local_port_range='32768 60999'
python /scratch/relaxed_repeats.py preview run nemotron-3.5-lightning-sft-ep8 \
  --base db5cca3f2f529557a50dc9c76d116469dfbbdb32 \
  --root <scratch root> --out <results dir>
```

It runs one launch a side at all 11 points and prints the speedup on its last line. It exits with code 1 by design, since a preview never writes a result block.

#### The text-prep rows

Both run on 16 CPUs:

```bash
python scripts/benchmarks/reference/compare.py run nemotron-3.5-lightning-data-processing-cpu16 --base db5cca3f2f529557a50dc9c76d116469dfbbdb32
python scripts/benchmarks/reference/compare.py run nemotron-3.5-lightning-tokenization-cpu16 --base db5cca3f2f529557a50dc9c76d116469dfbbdb32
```

#### Turning a change off

Set its switch to 0, for example `HALO_MAMBA2_KERNELS=0`. All 91 switches are listed in `agent-docs/reference/configuration-reference.md`.

### E. Third-party materials

My changes build on these libraries and papers:

<!-- figure:third-party -->

I also referenced these for the Mamba-2 kernels (no code reused):

- The chunked SSD decomposition from the [Mamba-2 paper](https://arxiv.org/abs/2405.21060) (Dao & Gu, 2024), and [mamba-ssm](https://github.com/state-spaces/mamba)'s Triton kernel layout
- mamba-ssm's stable intra-chunk backward (`_chunk_scan_bwd_ddAcs_stable`)
- Known bugs from mamba-ssm issues [#1061](https://github.com/state-spaces/mamba/issues/1061) and [#1015](https://github.com/state-spaces/mamba/issues/1015), pull requests [#997](https://github.com/state-spaces/mamba/pull/997) and [#1056](https://github.com/state-spaces/mamba/pull/1056), and Triton issue [#9433](https://github.com/triton-lang/triton/issues/9433)

[Flash Linear Attention](https://github.com/fla-org/flash-linear-attention)'s `chunk_simple_gla` was only used as a speed and accuracy comparison, not in the submitted code.
