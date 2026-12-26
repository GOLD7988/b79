import React from "react"; import { Composition, registerRoot } from "remotion"; import { Style } from "./Scene";
registerRoot(() => <Composition id="Style" component={Style} durationInFrames={60} fps={30} width={1080} height={1920} defaultProps={{ shot: "kid" as const }} />);
