export const projects = {
  rag: { title: 'Conhecimento conectado', category: 'GEN AI · PROJETO APLICADO · 2024', description: 'Um chatbot para consultar semanticamente a documentação técnica da TOTVS Varejo Supermercados, construído como projeto aplicado na PUC-Rio.', detail: 'Pipeline RAG sobre uma base Confluence 7.19: preparação dos documentos, embeddings multilíngues, recuperação vetorial e geração de respostas com contexto técnico.', stack: ['Python', 'multilingual-e5-large', 'Qdrant', 'Anthropic API', 'Docker'] },
  vision: { title: 'Além do que se vê', category: 'VISÃO COMPUTACIONAL · 2024–2025', description: 'Pizza-or-NotPizza: benchmark de classificação zero-shot comparando os modelos de visão-linguagem CLIP e SigLIP sobre o dataset Food-101.', detail: 'Avaliação de desempenho e qualidade de modelos pré-treinados em classificação de imagens, em ambiente de desenvolvimento com aceleração CUDA. O scanner da praça representa uma simulação educativa.', stack: ['Python', 'PyTorch', 'Hugging Face', 'CLIP', 'SigLIP', 'CUDA'] },
  rl: { title: 'Aprender a decidir', category: 'REINFORCEMENT LEARNING · PESQUISA · 2025', description: 'Projeto de pesquisa de replicação do paper KataCR, explorando um agente autônomo para Clash Royale.', detail: 'Pipeline com quatro etapas: captura via Scrcpy, percepção com YOLOv8, fusão de features e aprendizado por reforço offline com StARformer-3L. O projeto investiga a tomada de decisão do agente; não pressupõe uma taxa de vitória já validada.', stack: ['Python', 'YOLOv8', 'Offline RL', 'StARformer', 'ADB / Scrcpy', 'Docker'] },
  carla: { title: 'Percepção em movimento', category: 'SISTEMAS AUTÔNOMOS · 2024–2025', description: 'Experimento de visão computacional para veículos autônomos no simulador CARLA, com foco em condições viárias brasileiras.', detail: 'Comparação entre três agentes: baseline com sensor semântico, YOLO pré-treinado em COCO e YOLO com fine-tuning em dados de rodovias brasileiras.', stack: ['CARLA 0.9.15', 'Unreal Engine 4', 'Python', 'YOLOv8', 'Dataset customizado'] },
};

export const contact = {
  email: 'cslemess@gmail.com',
  github: 'https://github.com/cslemes',
  linkedin: 'https://linkedin.com/in/cslemes',
  pdf: '/curriculo-cristiano-lemes.pdf',
};
