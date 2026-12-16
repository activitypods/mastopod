import { arrayOf, literal } from './index';

const MENTION_REGEX = /<a href="([^"]*)" class="[^"]*?mention[^"]*?">@<span>(.*?)<\/span><\/a>/gm;

/** HTML content of an object, with the mentions linking to the actor pages of the app */
export const getContent = (object: any, activity?: any): string | undefined => {
  let content = object?.content ?? object?.contentMap;
  if (content && typeof content === 'object') content = literal(content) ?? Object.values(content)[0];
  if (typeof content !== 'string') return undefined;

  content = content.replaceAll('\n', '<br>');

  const mentions = arrayOf<any>(object.tag || activity?.tag).filter(tag => tag?.type === 'Mention');
  if (mentions.length > 0) {
    content = content.replaceAll(MENTION_REGEX, (match: string, actorUri: string, actorName: string) => {
      const mention = actorName.includes('@')
        ? mentions.find(m => m.name?.startsWith(`@${actorName}`))
        : mentions.find(m => m.name?.startsWith(`@${actorName}@`));
      return mention ? match.replace(actorUri, `/actor/${mention.name}`) : match;
    });
  }

  return content;
};

/** Plain text preview of an HTML content */
export const getPreview = (html: string | undefined, length: number) => {
  if (!html) return { preview: undefined, hasMore: false };
  const div = document.createElement('div');
  div.innerHTML = html;
  const text = div.textContent || '';
  return text.length > length
    ? { preview: `${text.substring(0, length)}...`, hasMore: true }
    : { preview: text, hasMore: false };
};
