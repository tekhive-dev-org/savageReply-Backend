import { openai } from "../config/openai";

export class TitleService {
  static async generateTitle(firstMessage: string): Promise<string> {
    const completion = await openai.chat.completions.create({ model: "gpt-4.1-mini", messages: [
          {
            role: "system",
            content: `Generate a short conversation title.
                      Rules:
                      - Maximum 6 words
                      - No quotation marks
                      - No full stop
                      - Return only the title
                    `,
          },
          { role: "user", content: firstMessage },
        ] });

    return (completion.choices[0].message.content?.trim() ?? "New Chat");
  }
}