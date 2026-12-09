import PushPrompt from "../push/PushPrompt";
import PushSubscribeStrip from "../push/PushSubscribeStrip";

export const slots = {
  "layout.top": { module: "webPush", Component: PushPrompt },
  "layout.beforeFooter": { module: "webPush", Component: PushSubscribeStrip },
};
