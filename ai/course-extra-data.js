// Further chapters and glossary entries.
window.K0P1Course.lessons.push(...[
  {
    "id": "from-model-to-assistant",
    "title": "From model to assistant",
    "short": "Training meets product design",
    "minutes": 4,
    "scene": "assistant",
    "summary": "Why a text predictor can become a helpful chat assistant, and what the surrounding app adds.",
    "terms": [
      "Pretraining",
      "Fine-tuning",
      "Instruction tuning",
      "Preference training",
      "Chat template"
    ],
    "sceneLabel": "Follow the training and application stages",
    "steps": [
      {
        "label": "Foundation",
        "title": "Start with a broadly trained model",
        "text": "Pretraining adjusts a model using a large collection of data. A common language-model objective is to predict a missing or next token. The result learns many patterns, but it is not automatically a finished chat product. Data quality, coverage, and the training objective affect what the model learns."
      },
      {
        "label": "Examples",
        "title": "Show the behaviour you want",
        "text": "Instruction tuning uses examples of requests and useful responses. This is further training: parameters change. The examples can teach response formats and habits such as explaining a concept or asking for a missing detail."
      },
      {
        "label": "Preferences",
        "title": "Compare possible responses",
        "text": "Preference training uses signals about which outputs are preferred. For example, a helpful explanation may be preferred over a vague one. Approaches include direct preference optimization and reinforcement learning from feedback. A preferred response is not necessarily factually correct. The data and evaluation still matter."
      },
      {
        "label": "Messages",
        "title": "Package a conversation for the model",
        "text": "A chat template converts role-labelled messages into the sequence the model expects. User and assistant turns may have special separators. The application must use a compatible format when sending the conversation."
      },
      {
        "label": "Application",
        "title": "Add the pieces people interact with",
        "text": "The product adds the interface, history management, tools, permissions, and other services around the tuned model. A change to the app can change the experience even when model weights stay the same. Prompting supplies input at inference time. Fine-tuning changes parameters through training."
      }
    ],
    "exploreTitle": "Compare two response styles",
    "exploreText": "Compare two response styles for the same request: “Explain a token to a beginner.”",
    "question": "Which action changes model parameters?",
    "answers": [
      "Formatting a message with a chat template",
      "Fine-tuning with training examples",
      "Opening the chat interface"
    ],
    "correct": 1,
    "explanation": "Fine-tuning is additional training. A template and an interface prepare or display input and output without updating weights.",
    "takeaways": [
      "Pretraining and later training shape model behaviour.",
      "Chat templates represent message structure.",
      "An assistant combines a model with an application."
    ],
    "sources": [
      [
        "Hugging Face: instruction tuning",
        "https://huggingface.co/learn/smol-course/en/unit1/1"
      ],
      [
        "Hugging Face: chat templates",
        "https://huggingface.co/docs/transformers/en/chat_templating"
      ]
    ]
  },
  {
    "id": "context-and-memory",
    "title": "Context and memory",
    "short": "What fits in the current request",
    "minutes": 4,
    "scene": "context",
    "summary": "Track the context-window allocation, see why complete messages are dropped, and compact a growing conversation.",
    "terms": [
      "Context window",
      "Output budget",
      "Persistent memory",
      "Compaction",
      "KV cache"
    ],
    "sceneLabel": "Assemble a request with a limited budget",
    "steps": [
      {
        "label": "Window",
        "title": "Each request has a finite space",
        "text": "The context window limits how many token positions a model can work with in a request. Instructions, a question, earlier messages, and retrieved material use input space; generation also needs an output allowance. The context window is measured in tokens; this bar uses small example units. The KV cache stores intermediate attention calculations (keys and values) so the model can process those tokens efficiently. It is not permanent memory. Chapter 13 shows how its memory use is estimated in GiB."
      },
      {
        "label": "History",
        "title": "The app chooses which history to send",
        "text": "The example starts with three earlier turns already loaded. Four units of instructions + four for the question + twelve for those turns = twenty input units. Another four units are reserved for output, so twenty-four of the starting thirty-two units are allocated before inserting a saved note. Set the window to 16 units and look for turns marked Outside. Those turns stay in the visible chat history, but are not included in the model’s current input. The model can no longer use their contents directly. This demo uses automatic truncation: when the window is full, a new turn replaces the oldest included turn. For example, 32 − 4 units of old history + 4 units of new history = 32/32. The visible conversation can keep growing while the current request stays within its limit. Compaction can preserve key details before the older input is excluded."
      },
      {
        "label": "Reserve",
        "title": "Leave room for an answer",
        "text": "The gold region stays reserved for output. Input messages are kept as complete four-unit turns. Set the window to twenty-four units and insert the two-unit saved note: one whole four-unit turn must be removed, so the allocation falls from twenty-four to twenty-two, leaving two free units. The note did consume space; removing the larger message freed more. The change message beside the controls explains each adjustment."
      },
      {
        "label": "Memory",
        "title": "Saved notes live outside the current window",
        "text": "An application can store a useful note outside the current request and insert it into later context. The metric note uses two units when enabled. It can preserve the preference even after the original turn is excluded. Application memory supplies input again; it does not update the model’s learned weights."
      },
      {
        "label": "Compact",
        "title": "Compact the history and compare the result",
        "text": "Keep adding turns until the metric preference falls outside the request, then compact the earlier turns. Compaction preserves important parts in a shorter summary inside the window. The application retains the originals and replaces their input cost with a four-unit summary. Without an included summary or saved note, details from an excluded turn need to be inserted into the context again before the model can use them. Add more turns, compact again, or restore the full history to compare. Notice how “Explain in one line” becomes “answer briefly”: compaction can soften constraints and omit details. Keep essential information explicit when the shorter summary loses it."
      }
    ],
    "exploreTitle": "Try the context window",
    "exploreText": "A full window drops older input when you add a turn. Compact first to preserve key details.",
    "question": "What usually happens when an app inserts a saved note into a request?",
    "answers": [
      "The note becomes part of the current context",
      "The model gains permanently updated weights",
      "The context limit disappears"
    ],
    "correct": 0,
    "explanation": "The note becomes supplied input. Application memory and weight updates are different mechanisms.",
    "takeaways": [
      "Visible chat history may exceed the supplied context.",
      "Saved notes must be supplied again to affect a later request.",
      "Truncation and summarization can lose useful information.",
      "The context window counts sequence positions; the KV cache occupies computer memory."
    ],
    "sources": [
      [
        "Anthropic: context engineering",
        "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents"
      ],
      [
        "Hugging Face: chat templates",
        "https://huggingface.co/docs/transformers/en/chat_templating"
      ],
      [
        "Hugging Face: how KV caching works",
        "https://huggingface.co/docs/transformers/en/cache_explanation"
      ]
    ]
  },
  {
    "id": "giving-ai-documents",
    "title": "Giving AI your documents",
    "short": "Retrieval before generation",
    "minutes": 5,
    "scene": "retrieval",
    "summary": "Follow a question through a tiny document collection and see how source material reaches an answer.",
    "terms": [
      "RAG",
      "Chunk",
      "Retrieval",
      "Vector database",
      "Grounding"
    ],
    "sceneLabel": "Search, supply evidence, and compose an answer",
    "steps": [
      {
        "label": "Prepare",
        "title": "Turn documents into useful passages",
        "text": "A document pipeline extracts text, keeps useful metadata, and divides material into chunks. The chunks need enough context to make sense. This handbook contains seven overlapping chunks: more than one can mention the library, a workshop, or borrowed equipment. Titles and source IDs help you inspect where each fact came from."
      },
      {
        "label": "Find",
        "title": "Retrieve passages relevant to a question",
        "text": "A retriever ranks chunks for a question. Different chunks can match different keywords and receive different scores. Search the library question: the closing-hours chunk matches more terms, while a loan-policy chunk contributes a separate requirement. The highlighted words and ranking bars show the overlap. Other systems can use vector similarity or combine it with keyword search."
      },
      {
        "label": "Supply",
        "title": "Put the retrieved text into the request",
        "text": "RAG supplies selected chunks alongside the question. Choose how many chunks to supply and compare the result. A highly ranked chunk may answer only part of a question, so the next chunk can provide another needed fact. Access rules determine which documents may be retrieved; adding context does not retrain the model."
      },
      {
        "label": "Answer",
        "title": "Connect the answer to its evidence",
        "text": "A language model can use retrieved passages to compose an answer. Follow the selected passage to the answer panel and inspect its source ID. A citation is useful only when the cited source supports the claim. For the library question, the answer combines the closing time from [A] with the student-card requirement from [E]. Select either citation to highlight and reveal the original chunk in Collection, then compare it with the claim."
      },
      {
        "label": "Missing",
        "title": "Handle a missing source honestly",
        "text": "Exclude the best matching chunk or reduce the number supplied, then compose the answer again. Some claims may remain supported while another part of the question lacks evidence. The answer identifies the missing fact instead of filling it in. The swimming-pool question has no matching source in this collection."
      }
    ],
    "exploreTitle": "Retrieve and compose",
    "exploreText": "Search the chunks, compose an answer, then inspect its source IDs.",
    "question": "What does ordinary RAG change for a request?",
    "answers": [
      "It permanently retrains the model on every retrieved file",
      "It supplies selected source material as context",
      "It guarantees every answer is true"
    ],
    "correct": 1,
    "explanation": "RAG retrieves information and supplies it as input. Correct retrieval and checking the answer are still necessary.",
    "takeaways": [
      "Retrieval and generation are separate stages.",
      "Keyword search and vector search are different retrieval methods.",
      "Check both the source and whether it supports the answer."
    ],
    "sources": [
      [
        "Hugging Face: a RAG walkthrough",
        "https://huggingface.co/learn/cookbook/en/rag_zephyr_langchain"
      ],
      [
        "Google: embeddings",
        "https://developers.google.com/machine-learning/crash-course/embeddings"
      ]
    ]
  },
  {
    "id": "tools-harnesses-agents",
    "title": "Tools, harnesses, and agents",
    "short": "Requests become controlled actions",
    "minutes": 5,
    "scene": "agent",
    "summary": "Separate the model’s requested action from the software that checks and executes it.",
    "terms": [
      "Tool",
      "Tool call",
      "Harness",
      "Agent",
      "Workflow"
    ],
    "sceneLabel": "Look up classroom supplies through a tool",
    "steps": [
      {
        "label": "Tools",
        "title": "A tool gives the application another capability",
        "text": "A tool is an operation such as checking inventory, calculating a value, or reading an approved file. The model receives a description of the available operation and the arguments it accepts. The software behind the tool performs the work. The inventory lookup in this demo checks how many notebooks or markers are left. “Stock” means the supplies available; lookup_stock is the name of this tool in the code. The model requests a lookup, and the tool reads the stored count."
      },
      {
        "label": "Request",
        "title": "The model can request a structured call",
        "text": "A tool-capable model can produce a request naming a tool and its arguments. That request is separate from execution. Choose “Create request” to inspect the tool name and argument. “Check permission” and “Run lookup” are separate actions. After the lookup, “Return result” sends the data back to the model; “Write answer” uses it. “Run example” plays the full route. Playback speed and pause controls let you inspect each stage."
      },
      {
        "label": "Harness",
        "title": "The harness manages the surrounding loop",
        "text": "The harness runs the model, routes tool calls, tracks state, and applies application rules. Here it checks whether inventory access is enabled and whether the item is valid. A blocked request must not silently execute. Run the example with inventory access switched off to see it stop at the permission check. Enable the read-only tool, then continue playback or run the lookup individually."
      },
      {
        "label": "Observe",
        "title": "A result becomes new information",
        "text": "The inventory lookup reads the stored count of the selected item and returns that number. At that point, the model has not received the result. Choose “Return result” to follow the labelled data packet from the tool, through the harness, back to the model. The JSON object contains the item and count. Only then does “Write answer” use that information. A requested tool call is not proof that the tool succeeded; inspect the returned data."
      },
      {
        "label": "Control",
        "title": "Choose how much freedom the task needs",
        "text": "The word agent is used for systems with different amounts of autonomy. A support “agent” may follow a fixed workflow: classify a ticket, search help articles, then draft a reply. A coding agent may choose which files to inspect, which tests to run, and what to change. A multi-agent system may divide research, writing, and checking between specialist agents. Ask what choices the model actually makes, which tools it may use, and when a person approves an action. This inventory example follows a fixed five-stage route. All of these designs need permissions, stopping conditions, and checks. More autonomy is not automatically more useful."
      }
    ],
    "exploreTitle": "Walk through one tool interaction",
    "exploreText": "Follow the labelled request and result. Play the route or inspect one stage at a time. Inventory access starts off.",
    "question": "Which component should enforce permission before a tool executes?",
    "answers": [
      "The final answer’s wording alone",
      "The model’s confidence level",
      "The application or harness executing the call"
    ],
    "correct": 2,
    "explanation": "The executing software must enforce permissions. A model-generated request alone does not grant access.",
    "takeaways": [
      "A requested action and its execution are separate.",
      "Tool results should be checked and fed back into the loop.",
      "Workflows and agents offer different amounts of model-directed control."
    ],
    "sources": [
      [
        "Anthropic: building effective agents",
        "https://www.anthropic.com/research/building-effective-agents"
      ],
      [
        "Hugging Face: what is an agent?",
        "https://huggingface.co/learn/agents-course/en/unit1/what-are-agents"
      ],
      [
        "OpenAI: a practical guide to building agents",
        "https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/"
      ]
    ]
  },
  {
    "id": "beyond-text",
    "title": "Beyond text",
    "short": "Images, audio, and representations",
    "minutes": 4,
    "scene": "multimodal",
    "summary": "See how different kinds of input can enter a model through different preprocessing paths.",
    "terms": [
      "Multimodal",
      "Processor",
      "Patch",
      "Audio frame",
      "Encoder"
    ],
    "sceneLabel": "Represent different input types",
    "steps": [
      {
        "label": "Inputs",
        "title": "A request can contain more than text",
        "text": "Multimodal systems handle more than one type of information, such as text and images or speech and text. Supported inputs and outputs depend on the model. The model needs compatible vision components to interpret an image accepted by the app."
      },
      {
        "label": "Prepare",
        "title": "Use the appropriate preprocessing",
        "text": "A processor prepares the model’s input. Text may be tokenized; an image may be resized and divided into patches; audio may be represented as frames or other numerical features. The actual pipeline depends on the architecture. The image example begins with a 4 × 4 grid of pixels; coarse mode averages neighbouring pixels into a 2 × 2 grid."
      },
      {
        "label": "Encode",
        "title": "Represent the input numerically",
        "text": "Encoders or other learned components transform prepared input into representations the system can use. Some designs connect a visual encoder to a language model; other designs use different shared or separate components."
      },
      {
        "label": "Combine",
        "title": "Combine the question with the input",
        "text": "The system can use a question such as “Describe this image” alongside visual information. The language part can then produce text related to the supplied content. Audio systems may transcribe, understand, or generate speech, depending on their design."
      },
      {
        "label": "Trade-offs",
        "title": "Resolution and detail have a cost",
        "text": "More patches or frames can preserve more detail while increasing computation or context use. Smaller representations can discard useful information. Toggle coarse and fine detail to see the number of units change in this small example. An AI description can misread small text or report the wrong number. For example, it might read “3.8 mm” as “38 mm”. When an exact word or number matters, zoom in on the original image or document and check the label, value, and units yourself."
      }
    ],
    "exploreTitle": "Change the input representation",
    "exploreText": "Choose text, an image, or an audio illustration. For image and audio, compare coarse and fine detail.",
    "question": "What determines whether a system can interpret an image?",
    "answers": [
      "The model and its compatible processing components",
      "The filename ending in .png by itself",
      "Increasing a text model’s temperature"
    ],
    "correct": 0,
    "explanation": "Image understanding requires appropriate model capabilities and processing. A file extension does not supply them.",
    "takeaways": [
      "Input types need compatible model components.",
      "Preprocessing turns inputs into usable numerical forms.",
      "Extra detail can require more resources."
    ],
    "sources": [
      [
        "Hugging Face: multimodal chat inputs",
        "https://huggingface.co/docs/transformers/en/chat_templating_multimodal"
      ],
      [
        "Hugging Face: image processors",
        "https://huggingface.co/docs/transformers/en/main_classes/image_processor"
      ]
    ]
  },
  {
    "id": "running-a-model",
    "title": "Running a model",
    "short": "CPU and RAM, GPU and VRAM",
    "minutes": 5,
    "scene": "runtime",
    "summary": "See how a CPU or GPU runs a model, where the model lives in memory, and why generation speed can differ.",
    "terms": [
      "Weights",
      "Inference engine",
      "CPU",
      "GPU",
      "API",
      "VRAM"
    ],
    "sceneLabel": "Compare CPU and GPU generation",
    "steps": [
      {
        "label": "Weights",
        "title": "The model files need an engine to run",
        "text": "Weights are the learned numbers saved in the model files. An inference engine loads supported model data and performs the calculations that generate a reply. The engine needs a processor and enough memory. Follow the route from weights, through the engine, to the computer running it. The comparison below gives both processors the same model and an 80-token reply."
      },
      {
        "label": "CPU / GPU",
        "title": "The processor does the work; memory holds the data",
        "text": "A CPU can run a language model using system RAM. A GPU can accelerate many of the model’s calculations. A dedicated graphics card normally has its own memory, called VRAM. The comparison is CPU versus GPU; RAM and VRAM are the places holding the data. Some devices use shared or unified memory instead. In this example, the CPU has 32 GiB of RAM and the GPU has 8 GiB of VRAM."
      },
      {
        "label": "Speed",
        "title": "A CPU can work, even if generation is slower",
        "text": "Play the comparison and watch the token counts. The GPU finishes while the CPU is still generating. We use illustrative generation rates of 8 tokens per second for the CPU and 32 for the GPU, giving 10 seconds versus 2.5 seconds for 80 tokens. These chosen rates explain the difference, rather than measuring your device. A supported GPU often generates faster when the workload fits, but the actual speed depends on the processor, model, memory bandwidth, and engine. This clock covers generation only; loading and the initial wait come before it."
      },
      {
        "label": "Local / hosted",
        "title": "CPU and GPU are hardware choices, not locations",
        "text": "Local means the engine runs on your computer. Hosted means it runs on another computer, reached through an API. Either location can use a CPU or a GPU. Switch locations and watch the model weights and inference engine move between the two computers. In local mode, your computer generates the answer. In hosted mode, the app stays on your computer, sends a prompt to the server through an API, and receives the generated reply. The highlighted box shows which computer does the model calculations. Location alone does not determine generation speed. A real hosted request can add network delay and waiting time."
      },
      {
        "label": "Memory fit",
        "title": "More RAM can let a CPU run a model that will not fit in VRAM",
        "text": "Change the example memory need from 6 GiB to 12 GiB. That includes the model and working memory in this example. It still fits in 32 GiB of system RAM, but it exceeds the GPU’s 8 GiB of VRAM. The CPU can continue; a run entirely on this GPU cannot start. Options include a smaller or quantized model, a GPU with more available memory, or an engine that splits work between CPU and GPU. Splitting work changes performance. More memory makes a model possible to load; it does not by itself make generation faster."
      }
    ],
    "exploreTitle": "Run the same task on both processors",
    "exploreText": "Play the comparison or advance its clock by 0.25 seconds. Both bars use the same 80-token target.",
    "question": "Which statement correctly describes CPU, GPU, RAM, and VRAM?",
    "answers": [
      "VRAM generates tokens without a processor",
      "Only a GPU can run a language model",
      "A CPU can use system RAM; a dedicated GPU uses VRAM for its supported calculations"
    ],
    "correct": 2,
    "explanation": "The CPU and GPU perform calculations. RAM and VRAM hold data. A suitable GPU can speed up generation, while enough system RAM can make a CPU run possible.",
    "takeaways": [
      "Weights are stored data; an inference engine runs them on supported hardware.",
      "A CPU can run a model using system RAM. A dedicated GPU normally uses its own VRAM.",
      "A GPU can accelerate generation, but model fit and actual hardware matter.",
      "Local and hosted describe the engine location. Either can use CPU or GPU.",
      "Comparison assumptions: one 80-token generation at chosen rates of 8 CPU tokens/sec and 32 GPU tokens/sec. Available memory is 32 GiB RAM and 8 GiB VRAM; the selected memory need includes weights and working memory. Loading, initial wait, network delay, and hybrid offloading are outside this clock."
    ],
    "sources": [
      [
        "llama.cpp: local inference components",
        "https://github.com/ggml-org/llama.cpp"
      ],
      [
        "Hugging Face: inference pipelines",
        "https://huggingface.co/docs/transformers/en/pipeline_tutorial"
      ],
      [
        "Hugging Face: running inference on a CPU",
        "https://huggingface.co/docs/transformers/main/en/perf_infer_cpu"
      ],
      [
        "NVIDIA: GPU computing and the CUDA platform",
        "https://docs.nvidia.com/cuda/cuda-programming-guide/index.html"
      ]
    ]
  },
  {
    "id": "speed-size-memory",
    "title": "Speed, size, and memory",
    "short": "Will it fit? How long will it take?",
    "minutes": 6,
    "scene": "performance",
    "summary": "Explore two practical questions: will a model fit in memory, and how long will its reply take?",
    "terms": [
      "Quantization",
      "KV cache",
      "Prefill",
      "Decode",
      "TTFT",
      "TPS",
      "Speculative decoding"
    ],
    "sceneLabel": "Explore one setting at a time",
    "steps": [
      {
        "label": "Model size",
        "title": "Will the model fit in memory?",
        "text": "A model stores learned numbers called weights. A model with more parameters has more numbers to store, so it usually needs more memory at the same precision. GPU memory is often called VRAM. Choose a model size and compare its estimated memory use with the GPU capacity. The bar includes space for running the model as well as its weights. GiB is a unit of memory, roughly a billion bytes."
      },
      {
        "label": "Fewer bits",
        "title": "The same model can use less space",
        "text": "Each weight is stored using a number of bits. Quantization stores weights with fewer bits, reducing the space they need. Keep the model size unchanged and try 16, 8, then 4 bits. Watch the weights shrink in the memory bar. This can help a model fit on your GPU, but the method can affect answer quality. Fewer bits do not guarantee faster replies."
      },
      {
        "label": "Context",
        "title": "A longer conversation also needs memory",
        "text": "Weights are only part of the memory budget. The KV cache holds intermediate attention calculations for tokens being processed, so the model can reuse them. In this example, using more context tokens makes the cache larger while the weights stay the same. Move the slider and watch only the cache segment grow. The runtime allowance represents other working memory. These estimates use one fixed example architecture; real models and engines can use different amounts."
      },
      {
        "label": "Reply time",
        "title": "First you wait, then the reply appears",
        "text": "There are two parts to waiting for a reply. Time to first token (TTFT) is the wait before the first piece appears. It includes processing the prompt, called prefill. After that, decode generates more tokens. Tokens per second (TPS) describes this writing speed. Try changing one control at a time: increase the initial wait, slow down writing, or ask for a longer reply. Each can increase the total time."
      },
      {
        "label": "Compare",
        "title": "A faster writing speed can still finish later",
        "text": "Compare two requests on the same time scale. Start with “Faster writing, longer wait”: B writes more tokens per second, but its longer initial wait makes it finish after A. Try the other comparisons to see the effect of a shorter generation time or a longer reply. When testing a real setup, compare the same task and check answer quality as well as total time. Speculative decoding is one speed technique: a drafting process proposes tokens and the main model checks them. Its benefit depends on the workload."
      }
    ],
    "exploreTitle": "Try a model size",
    "exploreText": "Change the model size or GPU capacity. The other settings stay fixed until you change them in a later step.",
    "question": "Which conclusion can you draw from a higher output TPS alone?",
    "answers": [
      "The answers must be more correct",
      "The whole request always finishes sooner",
      "Tokens are being emitted faster under that measurement"
    ],
    "correct": 2,
    "explanation": "Output rate describes one part of performance. Initial delay, output length, task quality, and measurement conditions also matter.",
    "takeaways": [
      "More parameters usually need more weight memory at the same precision.",
      "Fewer-bit weights use less space; a longer context can use more cache memory.",
      "Total reply time depends on the initial wait, writing speed, and reply length.",
      "Calculator details: weight storage = parameter count × bits ÷ 8. One GiB = 2³⁰ bytes. Quantization metadata is not included.",
      "Cache assumptions: one sequence, full attention, 32 layers, 8 KV heads, head dimension 128, and two-byte cache values. Other runtime memory is a fixed 2 GiB allowance.",
      "Timing assumptions: initial wait + (output tokens − 1) ÷ tokens per second, at a constant writing speed. Memory controls do not predict that speed. Comparison examples use fixed timing settings, separate from the earlier memory example."
    ],
    "sources": [
      [
        "Hugging Face: quantization overview",
        "https://huggingface.co/docs/transformers/en/quantization/overview"
      ],
      [
        "Hugging Face: KV cache strategies",
        "https://huggingface.co/docs/transformers/en/kv_cache"
      ],
      [
        "Hugging Face: generation strategies",
        "https://huggingface.co/docs/transformers/en/generation_strategies"
      ],
      [
        "Hugging Face: streaming and response timing",
        "https://huggingface.co/docs/text-generation-inference/en/conceptual/streaming"
      ]
    ]
  },
  {
    "id": "limits-and-evaluation",
    "title": "Limits and checking answers",
    "short": "Evidence, uncertainty, and evaluation",
    "minutes": 5,
    "scene": "evaluation",
    "summary": "Practise checking an answer against its source, then decide what a useful evaluation should measure.",
    "terms": [
      "Hallucination",
      "Evaluation",
      "Benchmark",
      "Data leakage",
      "Prompt injection"
    ],
    "sceneLabel": "Compare each answer with the source",
    "steps": [
      {
        "label": "Plausible",
        "title": "Fluent language can contain unsupported claims",
        "text": "A model can produce an answer that sounds clear while including false or unsupported details. This is often called a hallucination. Confident wording, a long explanation, or a citation-shaped string does not establish that a claim is correct."
      },
      {
        "label": "Evidence",
        "title": "Check the exact claim",
        "text": "Compare the answer with the source it relies on. Does the source exist, is it relevant, and does it support every important detail? One correct number does not justify an extra invented condition. Try the equipment-loan example. A supplied source can also be wrong or outdated. Here we treat the miniature handbook as the exercise’s reference."
      },
      {
        "label": "Unknown",
        "title": "Missing evidence should remain visible",
        "text": "An answer can appropriately say that the available material does not establish a fact. Recognising a gap is useful behaviour. Ask for the missing source or verify through another suitable channel rather than treating uncertainty as permission to guess. The café example distinguishes a weekday lunch schedule from information about Sunday opening."
      },
      {
        "label": "Evaluate",
        "title": "Test the task you actually care about",
        "text": "An evaluation uses examples, reference criteria, and measurements to assess a system. Benchmarks can help comparisons, but they may not represent your students, documents, or workflow. Keep test examples separate from training and development decisions to reduce misleading scores. Your practice score counts how many of four replies you classify correctly."
      },
      {
        "label": "Boundaries",
        "title": "Check information and actions",
        "text": "Documents and tool output can contain malicious instructions, sometimes called prompt injection. Treat retrieved material as data, enforce access in the application, and verify consequential actions. Reliable systems combine useful evidence, task-specific tests, and appropriate human review. An LLM’s own judgment can help review an answer, but it is not an independent guarantee of truth."
      }
    ],
    "exploreTitle": "Audit four miniature answers",
    "exploreText": "Read the source and reply. Classify the reply as supported, unsupported, or appropriately uncertain.",
    "question": "A reply gives the correct loan length and adds a fee absent from the source. How should you judge it?",
    "answers": [
      "Fully supported because one detail is correct",
      "It contains an unsupported claim",
      "Guaranteed correct because it sounds specific"
    ],
    "correct": 1,
    "explanation": "Check every meaningful claim. A supported loan length does not support an extra fee that the reference never states.",
    "takeaways": [
      "Check evidence at the level of individual claims.",
      "Recognising missing information is useful.",
      "Evaluate representative tasks and enforce action boundaries."
    ],
    "sources": [
      [
        "NIST: generative AI risk management profile",
        "https://doi.org/10.6028/NIST.AI.600-1"
      ],
      [
        "Hugging Face: evaluating models",
        "https://huggingface.co/docs/evaluate/en/index"
      ]
    ]
  }
]);
window.K0P1Course.glossary.push(...[
  [
    "Pretraining",
    "Initial large-scale training that learns general patterns from data.",
    "from-model-to-assistant"
  ],
  [
    "Fine-tuning",
    "Further training that adjusts model parameters for selected tasks, behaviour, or data.",
    "from-model-to-assistant"
  ],
  [
    "Instruction tuning",
    "Fine-tuning on examples of instructions and desired responses.",
    "from-model-to-assistant"
  ],
  [
    "Preference training",
    "Training that uses comparisons or reward signals about preferred outputs.",
    "from-model-to-assistant"
  ],
  [
    "Chat template",
    "A model-compatible format that turns role-labelled messages into a token sequence.",
    "from-model-to-assistant"
  ],
  [
    "Context window",
    "The sequence length a model can process under its configured limits. Input and generation need to fit applicable limits.",
    "context-and-memory"
  ],
  [
    "Output budget",
    "Space or a limit reserved for generated tokens in a request.",
    "context-and-memory"
  ],
  [
    "Persistent memory",
    "Information saved by an application outside a single request and potentially retrieved into future context.",
    "context-and-memory"
  ],
  [
    "Compaction",
    "Replacing a long history with a shorter representation, often a summary that may omit details.",
    "context-and-memory"
  ],
  [
    "RAG",
    "Retrieval-augmented generation: finding relevant information and supplying it as context for generation.",
    "giving-ai-documents"
  ],
  [
    "Chunk",
    "A passage of a document prepared as a unit for processing or retrieval.",
    "giving-ai-documents"
  ],
  [
    "Retrieval",
    "Finding information relevant to a query in an available collection.",
    "giving-ai-documents"
  ],
  [
    "Vector database",
    "A system that stores vectors and supports searching for similar representations.",
    "giving-ai-documents"
  ],
  [
    "Grounding",
    "Connecting an answer to supplied evidence or an external reference. Grounding still needs checking.",
    "giving-ai-documents"
  ],
  [
    "Tool",
    "An operation supplied by an application, such as a lookup or calculation, that software can execute.",
    "tools-harnesses-agents"
  ],
  [
    "Tool call",
    "A structured request naming a tool and its arguments. Execution requires the surrounding software.",
    "tools-harnesses-agents"
  ],
  [
    "Harness",
    "The software around a model that manages the execution loop, tools, context, state, and application rules.",
    "tools-harnesses-agents"
  ],
  [
    "Agent",
    "A system in which a model can choose steps or tools using a goal and observations. Definitions vary.",
    "tools-harnesses-agents"
  ],
  [
    "Workflow",
    "A process whose control flow is primarily defined in application code.",
    "tools-harnesses-agents"
  ],
  [
    "Multimodal",
    "Handling more than one type of information, such as text together with images or audio.",
    "beyond-text"
  ],
  [
    "Processor",
    "A component that prepares a model’s inputs, potentially combining tokenization with image or audio processing.",
    "beyond-text"
  ],
  [
    "Patch",
    "A region of an image treated as a processing unit in some vision architectures.",
    "beyond-text"
  ],
  [
    "Audio frame",
    "A short segment or representation of audio used during processing.",
    "beyond-text"
  ],
  [
    "Encoder",
    "A component that transforms input into representations used by a model or another component.",
    "beyond-text"
  ],
  [
    "Weights",
    "Learned numerical parameters stored with a model. They are data used by an inference engine.",
    "running-a-model"
  ],
  [
    "Inference engine",
    "Software that executes a supported model’s calculations on available hardware.",
    "running-a-model"
  ],
  [
    "CPU",
    "Central processing unit: a general-purpose processor that can run supported model operations.",
    "running-a-model"
  ],
  [
    "GPU",
    "Graphics processing unit: a processor useful for parallel calculations, including supported model operations.",
    "running-a-model"
  ],
  [
    "API",
    "Application programming interface: a defined way for software components to communicate, locally or remotely.",
    "running-a-model"
  ],
  [
    "VRAM",
    "Memory associated with a GPU on many systems, used for data such as weights, cache, and temporary results.",
    "running-a-model"
  ],
  [
    "Quantization",
    "Representing numerical values using fewer bits or a different limited set of values, with resource and accuracy trade-offs.",
    "speed-size-memory"
  ],
  [
    "KV cache",
    "Stored attention key and value information from earlier positions, reused during generation.",
    "speed-size-memory"
  ],
  [
    "Prefill",
    "The inference phase that processes the supplied prompt before subsequent token decoding.",
    "speed-size-memory"
  ],
  [
    "Decode",
    "The generation phase that produces subsequent output tokens.",
    "speed-size-memory"
  ],
  [
    "TTFT",
    "Time to first token: elapsed time until the first generated token is received under the chosen measurement.",
    "speed-size-memory"
  ],
  [
    "TPS",
    "Tokens per second: a rate that needs a defined tokenizer, phase, workload, and measurement method for meaningful comparison.",
    "speed-size-memory"
  ],
  [
    "Speculative decoding",
    "Generating draft token proposals and checking them with a target model to potentially reduce generation latency.",
    "speed-size-memory"
  ],
  [
    "Hallucination",
    "Generated content that is false or unsupported by the relevant evidence or reference.",
    "limits-and-evaluation"
  ],
  [
    "Evaluation",
    "Assessing a system against defined tasks, examples, and criteria.",
    "limits-and-evaluation"
  ],
  [
    "Benchmark",
    "A defined set of tests or tasks used to measure and compare performance under specified conditions.",
    "limits-and-evaluation"
  ],
  [
    "Data leakage",
    "Information from a test or target improperly influencing training or development, making evaluation misleading.",
    "limits-and-evaluation"
  ],
  [
    "Prompt injection",
    "Instructions in untrusted content that try to redirect a model or application away from its intended task.",
    "limits-and-evaluation"
  ]
]);
