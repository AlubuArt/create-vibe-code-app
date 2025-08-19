#!/usr/bin/env node

const { program } = require('commander');
const fs = require('fs-extra');
const path = require('path');
const { execSync } = require('child_process');

const TEMPLATES_DIR = path.join(__dirname, '..', 'templates');

// Initialize modules asynchronously
let chalk, fetch;

async function initializeModules() {
  const [chalkModule, fetchModule] = await Promise.all([
    import('chalk'),
    import('node-fetch')
  ]);
  chalk = chalkModule.default;
  fetch = fetchModule.default;
}

async function getAvailableTemplates() {
  try {
    const templateDirs = await fs.readdir(TEMPLATES_DIR);
    const templates = [];
    
    for (const dir of templateDirs) {
      const templatePath = path.join(TEMPLATES_DIR, dir);
      const stat = await fs.stat(templatePath);
      if (stat.isDirectory()) {
        templates.push(dir);
      }
    }
    
    return templates;
  } catch (error) {
    console.warn(chalk.yellow(`⚠️  Could not read templates directory: ${error.message}`));
    return ['next']; // Fallback to default template
  }
}

async function listTemplates() {
  const templates = await getAvailableTemplates();
  console.log(chalk.cyan('📋 Available templates:'));
  templates.forEach(template => {
    console.log(chalk.cyan(`   • ${template}`));
  });
}

async function validateTemplate(templateName) {
  const templates = await getAvailableTemplates();
  
  if (!templates.includes(templateName)) {
    console.error(chalk.red(`❌ Template "${templateName}" not found!`));
    console.error(chalk.red('Available templates:'));
    templates.forEach(template => {
      console.error(chalk.red(`   • ${template}`));
    });
    process.exit(1);
  }
  
  return templateName;
}

async function createVibeApp(projectName, planSource, templateName = 'next') {
  // Ensure modules are loaded
  if (!chalk) await initializeModules();
  
  // Validate template
  await validateTemplate(templateName);
  
  const targetDir = path.resolve(process.cwd(), projectName);
  const templateDir = path.join(TEMPLATES_DIR, templateName);
  const hasCustomPlan = planSource && (isUrl(planSource) || isLocalFile(planSource));
  
  console.log(chalk.blue(`🚀 Creating ${projectName} with template "${templateName}"...`));
  if (hasCustomPlan) {
    console.log(chalk.cyan(`📋 Custom project plan will be used from: ${planSource}`));
  }
  
  // Check if directory already exists
  if (fs.existsSync(targetDir)) {
    console.error(chalk.red(`❌ Directory ${projectName} already exists!`));
    process.exit(1);
  }

  try {
    // Step 1: Copy template
    console.log(chalk.yellow('📂 Copying template files...'));
    await copyTemplate(templateDir, targetDir, hasCustomPlan);
    
    // Step 2: Fetch custom project plan BEFORE replacing placeholders if provided
    if (hasCustomPlan) {
      if (isUrl(planSource)) {
        console.log(chalk.yellow('🌐 Fetching custom project plan from URL...'));
        await fetchProjectPlan(targetDir, planSource);
      } else if (isLocalFile(planSource)) {
        console.log(chalk.yellow('📁 Loading custom project plan from local file...'));
        await loadLocalProjectPlan(targetDir, planSource);
      }
      
      // Create basic directory structure for custom plans
      console.log(chalk.yellow('📁 Creating basic project structure...'));
      await createBasicStructure(targetDir);
    }
    
    // Step 3: Replace placeholders
    console.log(chalk.yellow('🔄 Replacing placeholders...'));
    await replacePlaceholders(targetDir, projectName, templateName);
    
    // Step 4: Install dependencies
    console.log(chalk.yellow('📦 Installing dependencies...'));
    await installDependencies(targetDir);
    
    // Success message with template-specific content
    console.log(chalk.green('\n✅ Project created successfully!'));
    console.log(chalk.cyan('\n🎯 Next steps:'));
    console.log(chalk.cyan(`   cd ${projectName}`));
    console.log(chalk.cyan('   npm run dev'));
    
    // Show project plan source
    if (hasCustomPlan) {
      console.log(chalk.green('\n📋 Custom project plan loaded:'));
      console.log(chalk.green(`   • Project plan fetched from: ${planSource}`));
      console.log(chalk.green('   • Check project-plan.md for your custom development tasks'));
      console.log(chalk.green('   • .cursor/rules/ is configured to follow your custom plan'));
    } else {
      // Template-specific features
      if (templateName === 'vercel-ai') {
        console.log(chalk.cyan('\n🤖 AI-powered features:'));
        console.log(chalk.cyan('   • Set up your OPENAI_API_KEY in .env.local'));
        console.log(chalk.cyan('   • Try the AI chat demo at http://localhost:3000'));
        console.log(chalk.cyan('   • Check project-plan.md for AI development tasks'));
        console.log(chalk.cyan('   • .cursor/rules/ is configured for AI assistants'));
      } else {
        console.log(chalk.cyan('\n📋 Development features:'));
        console.log(chalk.cyan('   • Check project-plan.md for your development backlog'));
        console.log(chalk.cyan('   • TypeScript + Tailwind CSS ready'));
        console.log(chalk.cyan('   • ESLint and Prettier configured'));
        console.log(chalk.cyan('   • .cursor/rules/ is configured for AI assistants'));
      }
    }
    
  } catch (error) {
    console.error(chalk.red(`❌ Error creating project: ${error.message}`));
    
    // Cleanup on error
    if (fs.existsSync(targetDir)) {
      console.log(chalk.yellow('🧹 Cleaning up...'));
      fs.removeSync(targetDir);
    }
    
    process.exit(1);
  }
}

async function copyTemplate(templateDir, targetDir, hasCustomPlan = false) {
  try {
    await fs.copy(templateDir, targetDir, {
      filter: (src) => {
        // Skip node_modules and other build artifacts
        const relativePath = path.relative(templateDir, src);
        
        // Skip the template's project-plan.md if we're using a custom plan
        if (hasCustomPlan && relativePath === 'project-plan.md') {
          return false;
        }
        
        // When using a custom plan, skip template implementation files
        // Only copy configuration and essential files
        if (hasCustomPlan) {
          // Skip implementation directories/files
          if (relativePath.startsWith('src/pages/') || 
              relativePath.startsWith('src/components/') ||
              relativePath === 'src/pages' ||
              relativePath === 'src/components') {
            return false;
          }
          
          // Skip README.md as it's template-specific
          if (relativePath === 'README.md') {
            return false;
          }
        }
        
        return !relativePath.includes('node_modules') && 
               !relativePath.includes('.next') &&
               !relativePath.includes('dist');
      }
    });
  } catch (error) {
    throw new Error(`Failed to copy template: ${error.message}`);
  }
}

async function replacePlaceholders(targetDir, projectName, templateName) {
  const filesToReplace = [
    'package.json',
    'project-plan.md',
    '.cursor/rules/project-guide.mdc',
    'README.md',
    'src/components/Header.tsx',
    'src/pages/index.tsx'
  ];
  
  for (const file of filesToReplace) {
    const filePath = path.join(targetDir, file);
    
    // Only try to replace placeholders in files that exist
    if (await fs.pathExists(filePath)) {
      try {
        let content = await fs.readFile(filePath, 'utf8');
        content = content.replace(/__PROJECT_NAME__/g, projectName);
        content = content.replace(/__TEMPLATE_NAME__/g, templateName);
        await fs.writeFile(filePath, content, 'utf8');
      } catch (error) {
        throw new Error(`Failed to replace placeholders in ${file}: ${error.message}`);
      }
    }
  }
}

async function fetchProjectPlan(targetDir, url) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout for custom plans
    
    const response = await fetch(url, { 
      signal: controller.signal,
      headers: {
        'User-Agent': 'create-vibe-app/0.2.0'
      }
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const content = await response.text();
    
    // Validate that we actually got markdown content
    if (!content.trim()) {
      throw new Error('Empty response from URL');
    }
    
    const projectPlanPath = path.join(targetDir, 'project-plan.md');
    await fs.writeFile(projectPlanPath, content, 'utf8');
    console.log(chalk.green(`✅ Custom project plan fetched successfully from ${url}`));
    
  } catch (error) {
    if (error.name === 'AbortError') {
      console.error(chalk.red(`❌ Timeout fetching project plan from ${url} (10s timeout)`));
    } else {
      console.error(chalk.red(`❌ Could not fetch project plan from ${url}: ${error.message}`));
    }
    
    // For custom plans, this is a critical error - don't fall back to template
    throw new Error(`Failed to fetch custom project plan from ${url}. Please check the URL and try again.`);
  }
}

async function loadLocalProjectPlan(targetDir, filePath) {
  try {
    // Resolve the file path relative to current working directory
    const sourcePath = path.resolve(process.cwd(), filePath);
    
    // Check if file exists
    if (!await fs.pathExists(sourcePath)) {
      throw new Error(`File not found: ${sourcePath}`);
    }
    
    // Read the content
    const content = await fs.readFile(sourcePath, 'utf8');
    
    // Validate that we actually got content
    if (!content.trim()) {
      throw new Error('File is empty');
    }
    
    const projectPlanPath = path.join(targetDir, 'project-plan.md');
    await fs.writeFile(projectPlanPath, content, 'utf8');
    console.log(chalk.green(`✅ Custom project plan loaded successfully from ${filePath}`));
    
  } catch (error) {
    console.error(chalk.red(`❌ Could not load project plan from ${filePath}: ${error.message}`));
    
    // For custom plans, this is a critical error - don't fall back to template
    throw new Error(`Failed to load custom project plan from ${filePath}. Please check the file path and try again.`);
  }
}

async function createBasicStructure(targetDir) {
  try {
    // Create basic src directory structure
    const srcDir = path.join(targetDir, 'src');
    const pagesDir = path.join(srcDir, 'pages');
    const componentsDir = path.join(srcDir, 'components');
    
    await fs.ensureDir(pagesDir);
    await fs.ensureDir(componentsDir);
    
    // Create a basic README.md for custom projects
    const readmePath = path.join(targetDir, 'README.md');
    const readmeContent = `# __PROJECT_NAME__

This project was created with create-vibe-code-app using a custom project plan.

## Getting Started

First, run the development server:

\`\`\`bash
npm run dev
# or
yarn dev
# or
pnpm dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Plan

Check \`project-plan.md\` for the development roadmap and tasks.

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
`;
    
    await fs.writeFile(readmePath, readmeContent, 'utf8');
    
  } catch (error) {
    throw new Error(`Failed to create basic structure: ${error.message}`);
  }
}

async function installDependencies(targetDir) {
  try {
    const originalCwd = process.cwd();
    process.chdir(targetDir);
    
    // Check if npm is available
    try {
      execSync('npm --version', { stdio: 'ignore' });
    } catch (error) {
      throw new Error('npm is not installed. Please install Node.js and npm first.');
    }
    
    console.log(chalk.gray('   Running npm install...'));
    execSync('npm install', { 
      stdio: 'pipe', // Hide npm output to keep our output clean
      encoding: 'utf8'
    });
    
    process.chdir(originalCwd);
  } catch (error) {
    throw new Error(`Failed to install dependencies: ${error.message}`);
  }
}

function isUrl(string) {
  try {
    new URL(string);
    return string.startsWith('http://') || string.startsWith('https://');
  } catch {
    return false;
  }
}

function isLocalFile(string) {
  // Check if it's a valid file path (not a URL) and ends with .md
  return !isUrl(string) && 
         string.endsWith('.md') && 
         (path.isAbsolute(string) || string.includes('/') || string.includes('\\'));
}

// CLI setup - wrapped in async function
async function setupCLI() {
  // Initialize modules first
  await initializeModules();
  
  program
    .name('create-vibe-code-app')
    .description('Create a Next.js project optimized for AI-driven development')
    .version('0.2.0-beta.2')
    .argument('[project-name]', 'name of the project to create')
    .argument('[plan-source]', 'optional URL or local file path to fetch project-plan.md from')
    .option('-t, --template <template>', 'template to use (default: next)', 'next')
    .option('--list-templates', 'list all available templates')
    .action(async (projectName, planSource, options) => {
      // Handle --list-templates flag first
      if (options.listTemplates) {
        await listTemplates();
        return;
      }
      
      // Validate project name (required unless listing templates)
      if (!projectName) {
        console.error(chalk.red('❌ Project name is required'));
        console.error(chalk.gray('\nUsage:'));
        console.error(chalk.gray('  create-vibe-code-app <project-name> [plan-source] [options]'));
        console.error(chalk.gray('  create-vibe-code-app --list-templates'));
        console.error(chalk.gray('\nExamples:'));
        console.error(chalk.gray('  create-vibe-code-app my-app'));
        console.error(chalk.gray('  create-vibe-code-app my-app --template vercel-ai'));
        console.error(chalk.gray('  create-vibe-code-app my-app https://example.com/plan.md'));
        console.error(chalk.gray('  create-vibe-code-app my-app ./custom-plan.md'));
        process.exit(1);
      }
      
      // Basic validation for project name
      if (!/^[a-zA-Z0-9_-]+$/.test(projectName)) {
        console.error(chalk.red('❌ Project name can only contain letters, numbers, hyphens, and underscores'));
        process.exit(1);
      }
      
      await createVibeApp(projectName, planSource, options.template);
    });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    console.error(chalk.red('❌ Unhandled Rejection at:'), promise, 'reason:', reason);
    process.exit(1);
  });

  // Parse CLI arguments
  program.parse();
}

// Start the CLI
setupCLI().catch(error => {
  console.error('Failed to initialize CLI:', error);
  process.exit(1);
}); 