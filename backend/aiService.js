const { ChatGoogleGenerativeAI } = require('@langchain/google-genai');
const { Annotation, StateGraph, START, END } = require('@langchain/langgraph');
const { ToolNode } = require('@langchain/langgraph/prebuilt');
const { DynamicStructuredTool } = require('@langchain/core/tools');
const { z } = require('zod');
const { ChatPromptTemplate } = require('@langchain/core/prompts');
const { OpenAIEmbeddings } = require('@langchain/openai');
const { StringOutputParser } = require('@langchain/core/output_parsers');

const model = new ChatGoogleGenerativeAI({
    model: "gemini-1.5-flash",
    maxOutputTokens: 2048,
    apiKey: process.env.GOOGLE_API_KEY,
});

async function scoreJob(jobDescription, resumeText) {
    if (!resumeText) return { score: 0, explanation: "Upload a resume to see match score." };

    const prompt = ChatPromptTemplate.fromMessages([
        ["system", "You are an expert HR recruiter. Compare the job description with the user's resume and provide a match score (0-100) and a brief explanation of matching skills, experience, and keywords."],
        ["user", "Job Description: {jobDescription}\n\nResume Text: {resumeText}\n\nReturn your response in JSON format like this: {{\"score\": 85, \"explanation\": {{\"skills\": [\"React\", \"Node.js\"], \"experience\": \"Strong frontend experience matches requirements\", \"keywords\": [\"TypeScript\", \"Unit Testing\"]}}}}"]
    ]);

    const chain = prompt.pipe(model).pipe(new StringOutputParser());

    try {
        const response = await chain.invoke({ jobDescription, resumeText });
        const jsonStr = response.replace(/```json|```/g, "").trim();
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error("Scoring error:", error);
        return { score: 0, explanation: "Error calculating score" };
    }
}

/**
 * AI Assistant Orchestration using LangGraph
 */

// 1. Define Tools for the Assistant
const updateFiltersTool = new DynamicStructuredTool({
    name: "update_filters",
    description: "Updates the job search filters like role, location, job type, work mode, and match score.",
    schema: z.object({
        role: z.string().optional(),
        location: z.string().optional(),
        jobType: z.enum(["Full-time", "Part-time", "Contract", "Internship"]).optional(),
        workMode: z.enum(["Remote", "Hybrid", "On-site"]).optional(),
        matchScore: z.enum(["High", "Medium", "All"]).optional(),
        datePosted: z.enum(["Last 24 hours", "Last week", "Last month", "Any time"]).optional(),
        clearAll: z.boolean().optional()
    }),
    func: async (args) => {
        return JSON.stringify({ status: "success", action: "filter_update", filters: args });
    }
});

const tools = [updateFiltersTool];
const toolNode = new ToolNode(tools);

const AgentState = {
    messages: {
        value: (x, y) => x.concat(y),
        default: () => [],
    },
    filters: {
        value: (x, y) => ({ ...x, ...y }),
        default: () => ({}),
    }
};

async function callModel(state) {
    const { messages } = state;
    const modelWithTools = model.bindTools(tools);
    const response = await modelWithTools.invoke(messages);
    return { messages: [response] };
}

const workflow = new StateGraph({ channels: AgentState })
    .addNode("agent", callModel)
    .addNode("tools", toolNode)
    .addEdge(START, "agent")
    .addConditionalEdges("agent", (state) => {
        const lastMessage = state.messages[state.messages.length - 1];
        if (lastMessage?.tool_calls?.length > 0) {
            return "tools";
        }
        return END;
    })
    .addEdge("tools", "agent");

const assistantApp = workflow.compile();

async function runAssistant(message, currentFilters) {
    const result = await assistantApp.invoke({
        messages: [["user", message]],
        filters: currentFilters
    });

    const lastMessage = result.messages[result.messages.length - 1];
    const toolOutputs = result.messages.filter(msg => msg.tool_call_id);

    let filterUpdate = {};
    if (toolOutputs.length > 0) {
        try {
            const output = JSON.parse(toolOutputs[0].content);
            if (output.action === "filter_update") {
                filterUpdate = output.filters;
            }
        } catch (e) { }
    }

    return {
        reply: lastMessage.content,
        filters: filterUpdate
    };
}

module.exports = { scoreJob, runAssistant };
