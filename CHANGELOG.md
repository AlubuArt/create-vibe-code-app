# Changelog

All notable changes to `create-vibe-code-app` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0-beta.1] - 2024-12-XX

### 🎉 Major Beta Release: Multiple Templates Support

This Beta release introduces significant new features including multiple templates, Vercel AI SDK integration, and enhanced CLI functionality.

### ✨ New Features

#### Template System
- **Multiple Templates**: Choose from `next` (default) or `vercel-ai` templates
- **Template Selection**: New `--template <name>` flag for choosing specific templates
- **Template Discovery**: New `--list-templates` flag to see all available templates
- **Dynamic Template Loading**: Automatic detection of available templates from the templates directory

#### Vercel AI Template
- **Complete AI Integration**: Pre-configured Vercel AI SDK with OpenAI
- **Working Chat Interface**: Ready-to-use AI chat component with streaming responses
- **API Endpoint**: Pre-built `/api/chat` endpoint with Edge Runtime
- **AI-Specific Project Plan**: Tailored development tasks for AI applications
- **Environment Setup Guide**: Clear instructions for OpenAI API key configuration

#### Enhanced CLI Experience
- **Improved Error Handling**: Better validation and user-friendly error messages
- **Enhanced Help**: Detailed usage examples and troubleshooting guides
- **URL Fetching Improvements**: 5-second timeout with graceful fallback
- **Better Argument Parsing**: Optional project name for template listing

### 🔧 Improvements

#### Developer Experience
- **Updated Documentation**: Comprehensive README with examples for all features
- **Enhanced Cursor Configuration**: Template-aware AI assistant rules
- **Better Project Plans**: Template-specific development roadmaps
- **Improved Error Messages**: More helpful feedback with solution suggestions

#### Technical Enhancements
- **Node.js 18+ Support**: Updated minimum Node.js version requirement
- **Enhanced Dependencies**: Updated Vercel AI SDK and OpenAI packages
- **Better Type Safety**: Improved TypeScript configuration
- **Streaming Support**: Real-time AI responses in chat interface

### 📦 Templates

#### `next` Template (Default)
- Next.js 14 with App Router
- TypeScript configuration
- Tailwind CSS styling
- ESLint & Prettier setup
- Cursor AI assistant rules
- Structured project plan

#### `vercel-ai` Template (New)
- All features from `next` template
- Vercel AI SDK integration
- OpenAI API configuration
- Working AI chat component
- Streaming chat responses
- AI-optimized project plan
- Enhanced Cursor configuration

### 🛠️ CLI Updates

#### New Commands
```bash
# List available templates
create-vibe-code-app --list-templates

# Create with specific template
create-vibe-code-app my-app --template vercel-ai

# Enhanced help
create-vibe-code-app --help
```

#### Improved Arguments
- Optional project name for listing templates
- Better error validation
- Enhanced usage examples

### 🔄 Breaking Changes
- **Node.js Requirement**: Now requires Node.js >= 18.0.0 (was >= 16.0.0)
- **CLI Version**: Updated internal version to 0.2.0-beta.1

### 🐛 Bug Fixes
- Fixed URL fetching timeout handling
- Improved placeholder replacement for multiple templates
- Better error handling for invalid template names
- Enhanced argument validation

### 📖 Documentation
- **Complete README Rewrite**: Added comprehensive documentation for all features
- **Template Documentation**: Detailed guides for each template
- **Environment Setup**: Clear instructions for AI template configuration
- **Troubleshooting Guide**: Common issues and solutions
- **CLI Reference**: Complete command documentation

### 🧪 Testing
- Tested template creation with both templates
- Verified URL fetching with fallback
- Validated error handling scenarios
- Confirmed placeholder replacement across templates

### 🚀 Migration Guide

#### For Existing Users
The default behavior remains unchanged - `create-vibe-code-app my-project` will create a standard Next.js project as before.

#### New Features Usage
```bash
# List available templates
npx create-vibe-code-app --list-templates

# Create AI-powered project
npx create-vibe-code-app my-ai-app --template vercel-ai

# Standard project (unchanged)
npx create-vibe-code-app my-project
```

### 🎯 Next Steps
- Integration tests implementation
- Stable release preparation
- Additional template options
- Enhanced AI capabilities

---

## [0.1.1] - 2024-XX-XX

### Added
- Initial Alpha release functionality
- Basic Next.js template with TypeScript and Tailwind CSS
- Cursor AI assistant configuration
- Project plan template
- URL-based project plan fetching

### Features
- Next.js 14 project generation
- TypeScript and Tailwind CSS setup
- ESLint and Prettier configuration
- Cursor AI assistant rules
- Remote project plan support

## [0.1.0] - 2024-XX-XX

### Added
- Initial release of create-vibe-code-app
- Basic CLI functionality
- Next.js template generation

### 🔧 Updated - Cursor Rules Migration

**Breaking Change:** Migrated from legacy `cursor.yaml` to modern `.cursor/rules/` system.

### ✨ Changed
- **Cursor Configuration**: Migrated from `cursor.yaml` to `.cursor/rules/project-guide.mdc`
- **MDC Format**: Now uses modern MDC (Markdown with metadata) format
- **Documentation**: Updated all references to use new `.cursor/rules/` structure
- **Tests**: Updated test suite to validate new structure
- **Compatibility**: Follows latest [Cursor documentation standards](https://docs.cursor.com/context/rules)

### 🛠️ Technical Details
- Replaced `cursor.yaml` with `.cursor/rules/project-guide.mdc`
- Updated CLI script to reference new file structure
- Modified all documentation and examples
- Updated E2E and unit tests

This update ensures compatibility with the latest Cursor AI editor and follows current best practices for AI assistant configuration. 