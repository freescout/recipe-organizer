import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import TagBadgeList from "./TagBadgeList";

const meta: Meta<typeof TagBadgeList> = {
  title: "Components/TagBadgeList",
  component: TagBadgeList,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof TagBadgeList>;

export const WithTags: Story = {
  args: {
    tags: ["vegan", "dinner", "quick"],
  },
};

export const FirstThree: Story = {
  args: {
    tags: ["vegan", "dinner", "quick", "comfort", "baked"],
    max: 3,
  },
};

export const Empty: Story = {
  args: {
    tags: [],
  },
};
