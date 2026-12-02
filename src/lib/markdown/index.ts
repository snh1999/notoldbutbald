import type { Features, MdastPluginList } from 'satteri';
import { commentsPlugin } from './comments';
import { decisionsPlugin } from './decisions';
import { mediaPlugin } from './media';
import { ownerMarkersPlugin } from './owner-markers';
import { sectionsPlugin } from './sections';
import { tiersPlugin } from './tiers';

export const projectMarkdownFeatures: Features = { directive: true };

export const projectMarkdownPlugins: MdastPluginList = [
  tiersPlugin,
  decisionsPlugin,
  mediaPlugin,
  commentsPlugin,
  sectionsPlugin,
  ownerMarkersPlugin,
];
