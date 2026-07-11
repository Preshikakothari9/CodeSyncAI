export const languageCatalog = {
  javascript: {
    id: 'javascript',
    label: 'JavaScript',
    monacoLanguage: 'javascript',
    extension: 'js',
    fileName: 'main.js',
    accent: '#f7df1e',
    sample: `const name = "CodeForge";\nconsole.log(\`Hello from \${name}\`);\n\nsetTimeout(() => {\n  console.log("Streaming output works.");\n}, 250);`
  },
  python: {
    id: 'python',
    label: 'Python',
    monacoLanguage: 'python',
    extension: 'py',
    fileName: 'main.py',
    accent: '#4b8bbe',
    sample: `import time\n\nfor index in range(4):\n    print(f"tick {index}")\n    time.sleep(0.2)\n\nprint("Python runner finished.")`
  },
  cpp: {
    id: 'cpp',
    label: 'C++',
    monacoLanguage: 'cpp',
    extension: 'cpp',
    fileName: 'main.cpp',
    accent: '#6295cb',
    sample: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  std::vector<int> values = {2, 4, 8, 16};\n  for (int value : values) {\n    std::cout << "value: " << value << "\\n";\n  }\n  return 0;\n}`
  },
  java: {
    id: 'java',
    label: 'Java',
    monacoLanguage: 'java',
    extension: 'java',
    fileName: 'Main.java',
    accent: '#f89820',
    sample: `public class Main {\n  public static void main(String[] args) {\n    for (int i = 0; i < 3; i++) {\n      System.out.println("frame " + i);\n    }\n  }\n}`
  }
};

export const listLanguages = () => Object.values(languageCatalog);

export const getLanguage = (languageId) => languageCatalog[languageId] || null;
