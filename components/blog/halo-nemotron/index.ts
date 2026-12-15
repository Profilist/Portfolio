import { createElement, type ComponentType } from "react";
import type { PostEmbeds } from "../embeds";
import * as F from "./figures";
import { MeasureRow } from "./measured";
import { MEASURES } from "./measures";
import * as M from "./method-diagrams";
import { NOTES } from "./notes";
import { HaloPreview } from "./preview";

/* Training Nemotron 3.5 Lightning 4.26x faster on Halo (content/blog/halo-nemotron.md): its interactive figures,
   ported from the Halo writeup (~/Projects/halo-writeup), and the notes behind phrases in its prose. Names are the
   writeup's own figure markers. */
const measures = Object.fromEntries(
  Object.keys(MEASURES).map((id): [string, ComponentType] => {
    const Measure = () => createElement(MeasureRow, { id });
    return [`m-${id}`, Measure];
  }),
);

export const haloNemotron: PostEmbeds = {
  figures: {
    arch: F.Arch,
    "base-mamba-share": F.BaseMambaShare,
    "base-moe-share": F.BaseMoeShare,
    "method-mamba": M.MethodMamba,
    "method-moe": M.MethodMoe,
    "method-mxfp8": M.MethodMxfp8,
    "method-mxfp8-points": M.MethodMxfp8Points,
    "method-graphs": M.MethodGraphs,
    "method-plan": M.MethodPlan,
    "method-fsdp": M.MethodFsdp,
    "method-launch": M.MethodLaunch,
    "method-dataprep": M.MethodDataprep,
    "results-points": F.ResultsPoints,
    "results-memory-chart": F.ResultsMemoryChart,
    "results-steps": F.ResultsSteps,
    "results-memory": F.ResultsMemory,
    "results-loss": F.ResultsLoss,
    "results-cpu": F.ResultsCpu,
    "launch-warm": F.LaunchWarm,
    "launch-cold": F.LaunchCold,
    "results-h100": F.ResultsH100,
    ablation: F.Ablation,
    platforms: F.Platforms,
    agents: F.Agents,
    "third-party": F.ThirdParty,
    "team-lead": F.TeamLead,
    ...measures,
  },
  notes: NOTES,
  preview: HaloPreview,
};
