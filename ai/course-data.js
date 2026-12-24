// Core chapter content. Keep IDs stable for bookmarks and saved progress.
window.K0P1Course = {
  "lessons": [
    {
      "id": "what-is-ai",
      "title": "What is AI?",
      "short": "Meet the system",
      "minutes": 3,
      "scene": "system",
      "summary": "A chatbot, an app, and a language model are related, but they do different jobs.",
      "terms": [
        "AI",
        "Machine learning",
        "LLM",
        "Inference"
      ],
      "sceneLabel": "Follow one question",
      "steps": [
        {
          "label": "Question",
          "title": "It starts with you",
          "text": "You type a question into an app. That app is the part you see: the text box, conversation history, and send button. The screen itself is not the language model. The same model can be used inside many different apps."
        },
        {
          "label": "App",
          "title": "The app prepares a request",
          "text": "The application collects your message and may add instructions or earlier conversation. It sends that input to software running the model. A service can run on a remote server or on your own computer."
        },
        {
          "label": "Model",
          "title": "The model processes the input",
          "text": "A large language model, or LLM, is a model trained on patterns in language. During inference, it uses its learned parameters and the supplied input to calculate possible next tokens. You will meet tokens in chapter 4."
        },
        {
          "label": "Answer",
          "title": "The app displays a response",
          "text": "The model produces output, and the app turns it into the answer you read. Features such as web search, saved memory, and file access need additional application components. They do not come automatically with every model."
        },
        {
          "label": "AI map",
          "title": "AI is the larger category",
          "text": "Artificial intelligence covers many approaches to tasks such as recognition, prediction, and planning. Machine learning learns patterns from data; deep learning uses multilayer neural networks. Most current LLMs are deep-learning models. AI is much broader than chatbots."
        }
      ],
      "exploreTitle": "Name the parts",
      "exploreText": "Select a component to see its job. You can also click it in the diagram.",
      "question": "Which component usually supplies a chat interface and saved conversation history?",
      "answers": [
        "The model weights alone",
        "The application around the model",
        "The graphics card"
      ],
      "correct": 1,
      "explanation": "The application provides the interface and manages the conversation. The model is the component it calls to generate output.",
      "takeaways": [
        "A model is one part of an AI application.",
        "Training creates learned parameters; inference uses them.",
        "AI includes much more than language models."
      ],
      "sources": [
        [
          "Google: introduction to machine learning",
          "https://developers.google.com/machine-learning/intro-to-ml/what-is-ml"
        ]
      ]
    },
    {
      "id": "how-we-got-here",
      "title": "How we got here",
      "short": "From rules to learning",
      "minutes": 4,
      "scene": "history",
      "summary": "Each approach changed what people could build. The earlier approaches did not disappear.",
      "terms": [
        "AI",
        "Machine learning",
        "Neural network",
        "Transformer"
      ],
      "sceneLabel": "A short history of approaches",
      "steps": [
        {
          "label": "Rules",
          "title": "People write the rules",
          "text": "Imagine a support program with a rule: if a message includes “opening hours”, return the shop schedule. The programmer decides how to respond. This can be useful without learning from examples. Rules-based systems remain useful today."
        },
        {
          "label": "Examples",
          "title": "Examples become part of the recipe",
          "text": "Instead of writing every rule, we can give a learning algorithm examples and an objective. It adjusts a model so it becomes better at a task, such as sorting messages or predicting a number. Learning from data does not mean a model will handle every new situation correctly."
        },
        {
          "label": "Networks",
          "title": "Neural networks learn many transformations",
          "text": "A neural network passes numerical information through connected layers. Its adjustable values are learned from data. Deep learning uses multiple layers to learn representations useful for a task. The name draws inspiration from biology."
        },
        {
          "label": "Attention",
          "title": "Transformers change how sequences are processed",
          "text": "The 2017 paper “Attention Is All You Need” introduced the Transformer architecture. Attention lets a position combine information from other relevant positions. Many language models now build on Transformer ideas. The original paper described an encoder–decoder translation model. Many chat LLMs use decoder-only designs."
        },
        {
          "label": "Assistants",
          "title": "Models become products you can talk to",
          "text": "Large-scale training, further tuning, inference software, and application design come together in an assistant. A modern chatbot is the result of all these components, not one new algorithm replacing everything that came before."
        }
      ],
      "exploreTitle": "Compare two ways of building a classifier",
      "exploreText": "Choose an approach to change the small system below.",
      "question": "What is the key change when moving from handwritten rules to machine learning?",
      "answers": [
        "A learning algorithm adjusts a model using examples and an objective",
        "The computer stops using any software",
        "The system becomes correct on every input"
      ],
      "correct": 0,
      "explanation": "Machine learning uses data to adjust a model. It still needs software, evaluation, and a well-chosen objective.",
      "takeaways": [
        "Rules and learned models can both be useful.",
        "Deep learning uses multilayer neural networks.",
        "An assistant combines a model with training choices and application software."
      ],
      "sources": [
        [
          "Vaswani et al.: Attention Is All You Need",
          "https://arxiv.org/abs/1706.03762"
        ]
      ]
    },
    {
      "id": "how-models-learn",
      "title": "How a model learns",
      "short": "Examples, errors, updates",
      "minutes": 4,
      "scene": "training",
      "summary": "Train a very small predictor and see the difference between learning and using what it learned.",
      "terms": [
        "Training",
        "Parameter",
        "Weight",
        "Loss",
        "Inference"
      ],
      "sceneLabel": "A tiny training loop",
      "steps": [
        {
          "label": "Data",
          "title": "Begin with examples",
          "text": "Our tiny dataset contains the pairs 1 → 2, 2 → 4, and 3 → 6. We want a model that predicts an output from an input. Its only adjustable parameter is a weight: prediction = input × weight."
        },
        {
          "label": "Predict",
          "title": "The first prediction is wrong",
          "text": "The initial weight is 0.50. For an input of 2, the prediction is 1, while the target is 4. The weight is a setting we can adjust; it is not a rule typed in by the student."
        },
        {
          "label": "Loss",
          "title": "Measure the mistake",
          "text": "A loss function turns the difference between a prediction and its target into a number. Here we use squared error for the selected example. Smaller loss means this prediction is closer to the target. A lower training loss alone does not prove a model works well on new data."
        },
        {
          "label": "Update",
          "title": "Adjust the weight and try again",
          "text": "Choose “Train model” to play ten updates, or “One update” to inspect a single change. Adjust playback speed or pause the sequence at any time. The demo calculates a gradient over the three training pairs, then adjusts the weight to reduce their average squared error. Successive updates bring the weight closer to 2. Real neural networks use many more parameters."
        },
        {
          "label": "Use it",
          "title": "Inference uses the learned setting",
          "text": "After training, move the input slider to 4. The model can now make a prediction for a value outside these three training examples. Using a model does not normally update its weights on every message. Try resetting, predicting 4 with the initial weight, and training again."
        }
      ],
      "exploreTitle": "Train a tiny predictor",
      "exploreText": "Play ten updates with Train model, or inspect One update at a time. Change the speed, pause, or reset; then try another input.",
      "question": "What normally changes during a training update?",
      "answers": [
        "Only the text displayed by the browser",
        "The model’s adjustable parameters",
        "Every future answer becomes guaranteed"
      ],
      "correct": 1,
      "explanation": "Training changes parameters such as weights. Inference uses the learned parameters to calculate an output.",
      "takeaways": [
        "Parameters are adjustable values in a model.",
        "Loss measures how an output differs from the objective.",
        "Training updates parameters; inference normally keeps them fixed."
      ],
      "sources": [
        [
          "Google: gradient descent",
          "https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent"
        ]
      ]
    },
    {
      "id": "words-into-numbers",
      "title": "Words into numbers",
      "short": "Tokens and embeddings",
      "minutes": 4,
      "scene": "tokens",
      "summary": "Follow text into a model, from pieces of language to numerical representations.",
      "terms": [
        "Token",
        "Tokenizer",
        "Vocabulary",
        "Embedding",
        "Vector"
      ],
      "sceneLabel": "Follow the text",
      "steps": [
        {
          "label": "Text",
          "title": "Your input starts as text",
          "text": "You see characters and words. The model works with numerical representations. A tokenizer is one of the components that connects those two worlds."
        },
        {
          "label": "Pieces",
          "title": "Text becomes tokens",
          "text": "A token can represent a word, part of a word, punctuation, or another text unit. In our toy tokenizer, “learning” is split into “learn” and “ing”. Type another sentence to see how the pieces change."
        },
        {
          "label": "IDs",
          "title": "Each piece has an ID",
          "text": "A tokenizer’s vocabulary connects token pieces to integer IDs. An ID identifies an entry; a larger ID does not mean a token is more important. The same text can tokenize differently with a different vocabulary."
        },
        {
          "label": "Vectors",
          "title": "Embeddings turn IDs into lists of numbers",
          "text": "A vector is a list of numbers. A token embedding looks up a learned numerical representation for an ID. The model can then perform calculations on these representations instead of manipulating words directly."
        },
        {
          "label": "Context",
          "title": "Surrounding tokens add information",
          "text": "An initial token embedding is only the starting point. A Transformer combines it with information about position and surrounding tokens. That helps the representation of “bank” differ between a river and a financial conversation. You will explore this context mixing in the next chapter."
        }
      ],
      "exploreTitle": "Try a different sentence",
      "exploreText": "Change the text. The pieces, IDs, and count update locally in your browser.",
      "question": "Which statement about tokens is correct?",
      "answers": [
        "Every token is exactly one English word",
        "A token’s ID tells us its importance",
        "Tokens can be words, subwords, or punctuation"
      ],
      "correct": 2,
      "explanation": "Tokens are units chosen by a tokenizer. They need not line up with whole words, and their IDs are vocabulary identifiers.",
      "takeaways": [
        "Tokens are not necessarily whole words.",
        "Token IDs identify vocabulary entries.",
        "Embeddings are numerical starting representations that later layers update."
      ],
      "sources": [
        [
          "Google: language models and tokens",
          "https://developers.google.com/machine-learning/crash-course/llm"
        ],
        [
          "Google: embeddings",
          "https://developers.google.com/machine-learning/crash-course/embeddings"
        ]
      ]
    },
    {
      "id": "inside-a-transformer",
      "title": "Inside a Transformer",
      "short": "Context, attention, layers",
      "minutes": 4,
      "scene": "attention",
      "summary": "Look inside the model component without needing to start with matrix equations.",
      "terms": [
        "Transformer",
        "Attention",
        "Embedding",
        "Layer",
        "Logits"
      ],
      "sceneLabel": "Watch information move between tokens",
      "steps": [
        {
          "label": "Input",
          "title": "Representations arrive at the model",
          "text": "The model receives numerical representations of tokens. In the diagrams, each token is a small block. The blocks stand for vectors, not boxes containing a dictionary definition."
        },
        {
          "label": "Position",
          "title": "Order needs a representation too",
          "text": "“A dog chased a person” and “A person chased a dog” contain similar words but mean different things. Transformer designs include positional information so the sequence order can affect their calculations."
        },
        {
          "label": "Attention",
          "title": "Attention combines information from other positions",
          "text": "At a token position, attention calculates a weighted combination of information from other allowed positions. Compare the two “bank” sentences below. The highlighted links illustrate how surrounding words can provide useful context."
        },
        {
          "label": "Layers",
          "title": "Several transformations work together",
          "text": "A Transformer block includes attention and a feed-forward network, with connections that preserve and combine information. Many blocks repeat this process. The representations change as they pass through these layers. The number and arrangement of blocks vary between architectures."
        },
        {
          "label": "Scores",
          "title": "The model produces next-token scores",
          "text": "For generation, the model maps the final representation to a set of vocabulary scores called logits. A probability calculation and a selection method turn those scores into a next-token choice. That is our next chapter. This sequence follows a causal text generator; Transformer architectures also support other tasks."
        }
      ],
      "exploreTitle": "Change the context around “bank”",
      "exploreText": "Switch sentences to change the illustrative information links.",
      "question": "What is attention doing in this explanation?",
      "answers": [
        "Combining information from relevant allowed token positions",
        "Searching the live internet automatically",
        "Proving the generated answer is true"
      ],
      "correct": 0,
      "explanation": "Attention mixes information between token positions. Web access requires other components, and attention does not guarantee factual correctness.",
      "takeaways": [
        "Tokens enter as numerical representations.",
        "Position and attention help the model use context.",
        "Repeated layers eventually produce scores used for prediction."
      ],
      "sources": [
        [
          "Vaswani et al.: Attention Is All You Need",
          "https://arxiv.org/abs/1706.03762"
        ],
        [
          "Google: large language models",
          "https://developers.google.com/machine-learning/crash-course/llm/transformers"
        ]
      ]
    },
    {
      "id": "one-token-at-a-time",
      "title": "One token at a time",
      "short": "Probabilities and generation",
      "minutes": 4,
      "scene": "generation",
      "summary": "Explore why the same prompt can lead to different answers, and what temperature changes.",
      "terms": [
        "Prompt",
        "Logits",
        "Sampling",
        "Temperature",
        "Context"
      ],
      "sceneLabel": "Choose a next token, then repeat",
      "steps": [
        {
          "label": "Prompt",
          "title": "Begin with the supplied context",
          "text": "A prompt is input supplied to the model. Here it is the short phrase “The sky is”. A real application may also include instructions, conversation history, or retrieved information before asking for a continuation."
        },
        {
          "label": "Scores",
          "title": "Scores become probabilities",
          "text": "The model produces logits for possible next tokens. A softmax calculation converts scores into a probability distribution. The bars below show a small invented vocabulary so you can inspect the choices."
        },
        {
          "label": "Temperature",
          "title": "Temperature changes how concentrated the choices are",
          "text": "Lower temperature makes this distribution more concentrated on high-scoring options. Higher temperature spreads probability more broadly. Move the slider and watch the bars change before sampling. Changing temperature changes the selection distribution while the learned parameters stay fixed."
        },
        {
          "label": "Choose",
          "title": "Sample one possible continuation",
          "text": "Press “Sample next token”. Sampling draws from the current distribution, so a less likely choice can still occur. Different generation systems can use other rules, including always selecting the highest score. The choices here use word-sized pieces to make the distribution easy to read."
        },
        {
          "label": "Repeat",
          "title": "The output becomes part of the next input",
          "text": "After a token is chosen, it joins the context used to calculate the next prediction. This loop continues until a stopping condition is reached, such as an end token or a length limit. Sample several times to see the output grow."
        }
      ],
      "exploreTitle": "Sample a continuation",
      "exploreText": "Change the temperature, then generate a few toy tokens. Reset to compare another run.",
      "question": "What does increasing temperature do in this demo?",
      "answers": [
        "It adds new facts to the model",
        "It spreads probability more broadly across choices",
        "It makes every answer more accurate"
      ],
      "correct": 1,
      "explanation": "Temperature changes how scores become a sampling distribution. It does not add knowledge or establish whether an answer is correct.",
      "takeaways": [
        "Generation selects from possible next tokens.",
        "Sampling can produce different continuations.",
        "Generated tokens join the context for the next prediction."
      ],
      "sources": [
        [
          "Google: language model probabilities",
          "https://developers.google.com/machine-learning/crash-course/llm"
        ]
      ]
    }
  ],
  "roadmap": [],
  "glossary": [
    [
      "AI",
      "Artificial intelligence: a broad field concerned with systems that perform tasks such as recognition, prediction, planning, and generation.",
      "what-is-ai"
    ],
    [
      "Machine learning",
      "An approach that uses data and an objective to adjust a model, instead of writing every decision rule by hand.",
      "how-we-got-here"
    ],
    [
      "Deep learning",
      "Machine learning using neural networks with multiple learned layers.",
      "how-we-got-here"
    ],
    [
      "LLM",
      "Large language model: a model trained at scale on language-related data and tasks, often used to predict or generate token sequences.",
      "what-is-ai"
    ],
    [
      "Training",
      "The process of adjusting model parameters using data and an objective.",
      "how-models-learn"
    ],
    [
      "Inference",
      "Using a trained model to calculate an output. Its weights normally remain fixed during this use.",
      "what-is-ai"
    ],
    [
      "Parameter",
      "An adjustable numerical value in a model. Training determines many of these values.",
      "how-models-learn"
    ],
    [
      "Weight",
      "A kind of model parameter that changes how numerical information is combined or transformed.",
      "how-models-learn"
    ],
    [
      "Loss",
      "A numerical measure of how a model’s output differs from a chosen objective.",
      "how-models-learn"
    ],
    [
      "Gradient",
      "Information about how changing parameters would change a loss. A training algorithm can use it to choose an update direction.",
      "how-models-learn"
    ],
    [
      "Neural network",
      "A model made of connected layers of numerical calculations and adjustable parameters.",
      "how-we-got-here"
    ],
    [
      "Token",
      "A unit from a tokenizer’s vocabulary. It may correspond to a word, subword, punctuation, or another piece of data.",
      "words-into-numbers"
    ],
    [
      "Tokenizer",
      "The component that converts text into a sequence of token IDs and can map those IDs back to text.",
      "words-into-numbers"
    ],
    [
      "Vocabulary",
      "The collection of token pieces and IDs supported by a tokenizer.",
      "words-into-numbers"
    ],
    [
      "Embedding",
      "A learned vector representation for an item, such as a token. Later model layers can add contextual information.",
      "words-into-numbers"
    ],
    [
      "Vector",
      "An ordered list of numbers. Models use vectors to represent and process information.",
      "words-into-numbers"
    ],
    [
      "Transformer",
      "A neural-network architecture built around attention and other transformations, with positional information for sequences.",
      "inside-a-transformer"
    ],
    [
      "Attention",
      "A mechanism that forms weighted combinations of information from allowed token positions.",
      "inside-a-transformer"
    ],
    [
      "Layer",
      "A stage of numerical transformation in a model. A network can contain many layers.",
      "inside-a-transformer"
    ],
    [
      "Logits",
      "Unnormalized scores for possible predictions. In text generation, they can be converted into next-token probabilities.",
      "one-token-at-a-time"
    ],
    [
      "Prompt",
      "The input supplied to a model, potentially including instructions, a question, history, or other context.",
      "one-token-at-a-time"
    ],
    [
      "Context",
      "Information supplied for the current prediction, including earlier tokens that the model is allowed to use.",
      "one-token-at-a-time"
    ],
    [
      "Sampling",
      "Choosing an outcome using a probability distribution rather than necessarily taking the highest-scoring one.",
      "one-token-at-a-time"
    ],
    [
      "Temperature",
      "A setting that rescales scores before sampling. Lower values generally concentrate probability; higher values spread it.",
      "one-token-at-a-time"
    ]
  ]
};
