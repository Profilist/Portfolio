import haloVideo from "@/src/assets/videos/halo.mp4?url";
import lifeosVideo from "@/src/assets/videos/lifeos.mp4?url";
import offTheHookVideo from "@/src/assets/videos/offthehook.mp4?url";
import onTheDotVideo from "@/src/assets/videos/onthedot.mp4?url";
import pmoVideo from "@/src/assets/videos/pmo.mp4?url";
import pokestratorVideo from "@/src/assets/videos/pokestrator_demo.mp4?url";
import tidesVideo from "@/src/assets/videos/tides.mp4?url";
import yoloVideo from "@/src/assets/videos/yolo.mp4?url";
import haloPoster from "@/src/assets/video-posters/halo.jpg?url";
import lifeosPoster from "@/src/assets/video-posters/lifeos.jpg?url";
import offTheHookPoster from "@/src/assets/video-posters/offthehook.jpg?url";
import onTheDotPoster from "@/src/assets/video-posters/onthedot.jpg?url";
import pmoPoster from "@/src/assets/video-posters/pmo.jpg?url";
import pokestratorPoster from "@/src/assets/video-posters/pokestrator_demo.jpg?url";
import tidesPoster from "@/src/assets/video-posters/tides.jpg?url";
import yoloPoster from "@/src/assets/video-posters/yolo.jpg?url";

export interface ProjectPreviewImage {
  src: string;
  alt: string;
  position?: {
    top?: string;
    left?: string;
  };
}

export interface ProjectTech {
  name: string;
  icon: string;
}

export interface ProjectLinks {
  github?: string;
  demo?: string;
  devpost?: string;
}

export interface ProjectDemo {
  type: "video" | "image";
  url: string;
  poster?: string;
  ratioClass?: string;
}

export interface ProjectRecord {
  title: string;
  description: string;
  links: ProjectLinks;
  techStack: ProjectTech[];
  demo: ProjectDemo;
  image: string;
  alt: string;
  href: string;
  previewImages?: ProjectPreviewImage[];
  featureOnHome?: boolean;
  /** The label on the home page; defaults to the title in lowercase. */
  homeName?: string;
  /** Extra classes for the icon, e.g. rounding a logo that fills its tile. */
  iconClassName?: string;
}

export interface Project {
  name: string;
  image: string;
  iconClassName?: string;
  alt: string;
  description: string;
  href: string;
  video?: string;
  poster?: string;
  previewImages?: ProjectPreviewImage[];
}

export const projectCatalog: ProjectRecord[] = [
  {
    title: "SFT optimization",
    description: "Training Nemotron 3.5 Lightning 4.26x faster on Halo",
    links: {
      github: "https://github.com/Profilist/halo/tree/opt-nemotron",
      demo: "/studio/halo-nemotron",
    },
    techStack: [{ name: "Python", icon: "/tech/python.svg" }],
    demo: {
      type: "video",
      url: haloVideo,
      poster: haloPoster,
    },
    image: "/projects/halo.png",
    alt: "Halo logo",
    href: "/studio/halo-nemotron",
    featureOnHome: true,
    homeName: "SFT optimization",
    iconClassName: "rounded-2xl",
  },
  {
    title: "Pokestrator",
    description: "A self-improving agent that builds its own tools to solve limitations",
    links: {
      github: "https://github.com/Profilist/pokestrator",
      demo: "https://github.com/Profilist/pokestrator",
    },
    techStack: [
      { name: "Python", icon: "/tech/python.svg" },
      { name: "Claude", icon: "/tech/claude.svg" },
      { name: "TypeScript", icon: "/tech/typescript.svg" },
      { name: "React Native", icon: "/tech/react.svg" },
    ],
    demo: {
      type: "video",
      url: pokestratorVideo,
      poster: pokestratorPoster,
    },
    image: "/projects/pokestrator_demo.png",
    alt: "pokestrator",
    href: "https://github.com/Profilist/pokestrator",
    featureOnHome: true,
  },
  {
    title: "Tides",
    description: "An agentic design platform integrated directly with user data",
    links: {
      github: "https://github.com/Profilist/tides",
      demo: "https://github.com/Profilist/tides",
    },
    techStack: [
      { name: "Express", icon: "/tech/express.svg" },
      { name: "Bun", icon: "/tech/bun.svg" },
      { name: "Supabase", icon: "/tech/supabase.svg" },
      { name: "PostgreSQL", icon: "/tech/postgresql.svg" },
      { name: "React", icon: "/tech/react.svg" },
      { name: "TypeScript", icon: "/tech/typescript.svg" },
    ],
    demo: {
      type: "video",
      url: tidesVideo,
      poster: tidesPoster,
    },
    image: "/projects/tides.png",
    alt: "tides",
    href: "https://github.com/Profilist/tides",
    featureOnHome: false,
  },
  {
    title: "pmo",
    description: "A minimal Pomodoro timer desktop app",
    links: {
      github: "https://github.com/Profilist/pmo",
      demo: "https://github.com/Profilist/pmo/releases",
    },
    techStack: [
      { name: "Go", icon: "/tech/golang.svg" },
      { name: "React", icon: "/tech/react.svg" },
      { name: "TypeScript", icon: "/tech/typescript.svg" },
    ],
    demo: {
      type: "video",
      url: pmoVideo,
      poster: pmoPoster,
    },
    image: "/projects/pmo.png",
    alt: "pmo",
    href: "https://github.com/Profilist/pmo",
    previewImages: [
      {
        src: "/projects/pmo2.png",
        alt: "pmo",
        position: { top: "-0px", left: "-8px" },
      },
      {
        src: "/projects/pmo1.png",
        alt: "pmo",
        position: { top: "112px", left: "104px" },
      },
    ],
    featureOnHome: false,
  },
  {
    title: "On The Dot",
    description: "A web-based trivia game with 20,000+ plays",
    links: {
      github: "https://github.com/Profilist/on-the-dot",
      demo: "https://www.playonthedot.com",
    },
    techStack: [
      { name: "React", icon: "/tech/react.svg" },
      { name: "TypeScript", icon: "/tech/typescript.svg" },
      { name: "Supabase", icon: "/tech/supabase.svg" },
      { name: "PostgreSQL", icon: "/tech/postgresql.svg" },
      { name: "Python", icon: "/tech/python.svg" },
    ],
    demo: {
      type: "video",
      url: onTheDotVideo,
      poster: onTheDotPoster,
    },
    image: "/projects/onthedot.svg",
    alt: "on the dot",
    href: "https://www.playonthedot.com",
    featureOnHome: true,
  },
  {
    title: "Off The Hook",
    description: "A phishing ARG that lets you become the hacker",
    links: {
      github: "https://github.com/Profilist/off-the-hook",
      demo: "https://github.com/Profilist/off-the-hook",
    },
    techStack: [
      { name: "React", icon: "/tech/react.svg" },
      { name: "JavaScript", icon: "/tech/javascript.svg" },
      { name: "Flask", icon: "/tech/flask.svg" },
      { name: "MongoDB", icon: "/tech/mongodb.svg" },
      { name: "Python", icon: "/tech/python.svg" },
    ],
    demo: {
      type: "video",
      url: offTheHookVideo,
      poster: offTheHookPoster,
    },
    image: "/projects/offthehook.svg",
    alt: "off the hook",
    href: "https://github.com/Profilist/off-the-hook",
    previewImages: [],
    featureOnHome: false,
  },
  {
    title: "LifeOS",
    description: "A multi-modal MCP layer for real life.",
    links: {
      github: "https://github.com/owenguoo/LifeOS",
      demo: "https://life-os-iota.vercel.app",
    },
    techStack: [
      { name: "Python", icon: "/tech/python.svg" },
      { name: "Redis", icon: "/tech/redis.svg" },
      { name: "Qdrant", icon: "/tech/qdrant.svg" },
      { name: "Supabase", icon: "/tech/supabase.svg" },
      { name: "Docker", icon: "/tech/docker.svg" },
      { name: "AWS", icon: "/tech/aws.svg" },
      { name: "Next.js", icon: "/tech/nextjs.svg" },
      { name: "React", icon: "/tech/react.svg" },
      { name: "TypeScript", icon: "/tech/typescript.svg" },
    ],
    demo: {
      type: "video",
      url: lifeosVideo,
      poster: lifeosPoster,
    },
    image: "/projects/monitor.svg",
    alt: "LifeOS",
    href: "https://github.com/owenguoo/LifeOS",
  },
  {
    title: "Saving Christmas",
    description: "A 2D Christmas platformer game developed using Unity and C#",
    links: {
      github: "https://github.com/Profilist/Saving-Christmas",
      demo: "https://decypherx.itch.io/saving-christmas",
    },
    techStack: [
      { name: "Unity", icon: "/tech/unity.svg" },
      { name: "C#", icon: "/tech/csharp.svg" },
    ],
    demo: {
      type: "image",
      url: "/projects/savingchristmas.png",
    },
    image: "/projects/savingchristmas.png",
    alt: "saving christmas",
    href: "https://decypherx.itch.io/saving-christmas",
  },
  {
    title: "Autonomous Vision Systems for Self-Driving Cars",
    description: "An analysis of object detection pipelines for self-driving cars",
    links: {
      github: "https://github.com/Profilist/Autonomous-Driving",
      demo: "https://github.com/Profilist/Autonomous-Driving/blob/main/Object%20Detection%20in%20Autonomous%20Cars.ipynb",
    },
    techStack: [
      { name: "Python", icon: "/tech/python.svg" },
      { name: "TensorFlow", icon: "/tech/tensorflow.svg" },
    ],
    demo: {
      type: "video",
      url: yoloVideo,
      poster: yoloPoster,
    },
    image: "/projects/onthedot.svg",
    alt: "autonomous vision systems",
    href: "https://github.com/Profilist/Autonomous-Driving",
  },
  {
    title: "ML Research Paper",
    description: "A research paper on ML approach to detect fraudulent customers",
    links: {
      github: "https://github.com/Profilist/Financial-Fraud-Detection",
      demo: "https://jhss.scholasticahq.com/article/85172-a-machine-learning-approach-to-detect-fraudulent-customers-based-on-their-financial-transaction-history",
    },
    techStack: [
      { name: "Python", icon: "/tech/python.svg" },
    ],
    demo: {
      type: "image",
      url: "/projects/JHSS.avif",
    },
    image: "/projects/JHSS.avif",
    alt: "research paper",
    href: "https://github.com/Profilist/Financial-Fraud-Detection",
  },
];

export const projects: Project[] = projectCatalog
  .filter((project) => project.featureOnHome)
  .map((project) => ({
    name: project.homeName ?? project.title.toLowerCase(),
    image: project.image,
    iconClassName: project.iconClassName,
    alt: project.alt,
    description: project.description,
    href: project.href,
    video: project.demo.type === "video" && !(project.previewImages && project.previewImages.length > 0)
      ? project.demo.url
      : undefined,
    poster: project.demo.poster,
    previewImages: project.previewImages,
  }));
