/* The notes behind phrases in the prose, placed as links to #note:<id>. Each is a numbered list. */
export const NOTES: Record<string, string[]> = {
  "mxfp8-ops": [
    "Expert up projection, forward",
    "Expert down projection, forward",
    "Expert input gradients",
    "Mamba in projection, forward and input gradient",
    "Mamba out projection, forward and input gradient",
    "Shared expert up projection, forward and input gradient",
    "Shared expert down projection, forward and input gradient",
    "Attention Q, K, V projections, input gradient",
    "Attention output projection, input gradient",
  ],
  "router-ops": [
    "Cast the activations to FP32",
    "Cast the router weight to FP32",
    "The router GEMM, in FP32",
    "Sigmoid",
    "Add the correction bias, used to pick the experts",
    "Top-6",
    "Gather the 6 chosen scores",
    "Sum them",
    "Add a small epsilon",
    "Divide, to renormalize",
    "Multiply by the 2.5 scaling factor",
  ],
};
