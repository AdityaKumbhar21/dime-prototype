/**
 * Action → guide link map.
 * TODO: replace every `#` with a real guide URL once the Dime team provides them.
 * These are placeholders only; nothing is scraped or copied.
 */
export interface GuideLink {
  href: string;
  placeholder: boolean;
}

const todo: GuideLink = { href: "#", placeholder: true };

export const CONTENT_MAP: Readonly<Record<string, GuideLink>> = {
  emergency_fund: todo,
  health_insurance: todo,
  term_insurance: todo,
  debt: todo,
  credit_cards: todo,
  emi: todo,
  saving_habit: todo,
  sip_basics: todo,
  goal_setting: todo,
  safety_review: todo,
  stability_review: todo,
  freedom_review: todo,
};

export function guideFor(contentKey: string): GuideLink {
  return CONTENT_MAP[contentKey] ?? todo;
}
