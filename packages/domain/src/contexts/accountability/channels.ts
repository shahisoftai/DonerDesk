/** Where feedback arrives. A channel is a row; nothing branches on a channel's name. */
export interface ChannelDef { key: string; label: string; /** The person can be reached back through it, so a reply can be sent. */ canReply: boolean }

export const CHANNELS = {
  HOTLINE: { key: "HOTLINE", label: "Hotline or phone call", canReply: true },
  SMS: { key: "SMS", label: "Text message", canReply: true },
  EMAIL: { key: "EMAIL", label: "Email", canReply: true },
  WEB_FORM: { key: "WEB_FORM", label: "Web form", canReply: false },
  SUGGESTION_BOX: { key: "SUGGESTION_BOX", label: "Suggestion box", canReply: false },
  IN_PERSON: { key: "IN_PERSON", label: "In person", canReply: true },
  COMMUNITY_MEETING: { key: "COMMUNITY_MEETING", label: "Community meeting", canReply: false },
  FIELD_STAFF: { key: "FIELD_STAFF", label: "Told to a staff member", canReply: true },
} as const satisfies Record<string, ChannelDef>;

export type ChannelKey = keyof typeof CHANNELS;
export const CHANNEL_KEYS = Object.keys(CHANNELS) as ChannelKey[];
export const isChannelKey = (v: unknown): v is ChannelKey => typeof v === "string" && Object.hasOwn(CHANNELS, v);
