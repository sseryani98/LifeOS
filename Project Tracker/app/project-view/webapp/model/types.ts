import type Event from "sap/ui/base/Event";
import type Context from "sap/ui/model/odata/v4/Context";

export interface StoryRow {
  ID: string;
  story: string;
}

export interface ChainStorySource {
  nextActionStory: string | null;
  stories: StoryRow[];
}

export type SideEffectPath =
  | { $PropertyPath: string }
  | { $NavigationPropertyPath: string };

export type RowPressEvent = Event<{ bindingContext: Context }>;
