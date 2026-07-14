'use strict'
/**
 * bundle-source.mjs — Copies the Hermes Agent source tree into
 * apps/desktop/build/hermes-source/ so it can be shipped as an extraResource
 * inside the portable Windows .exe.
 *
 * The bundled source lets install.ps1 bootstrap fully offline: the
 * local-source-copy path (gated on SOURCE_REPO_ROOT) copies it to the install
 * directory instead of cloning from GitHub.
 */

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const DESKTOP_ROOT = resolve(__dirname, '..')
const REPO_ROOT = resolve(DESKTOP_ROOT, '..', '..')
const DEST_DIR = join(DESKTOP_ROOT, 'build', 'hermes-source')

// ---------------------------------------------------------------------------
// Exclusions: everything that is NOT needed for install.ps1's python stage
// (pip install from source) or that would bloat the exe for no reason.
// ---------------------------------------------------------------------------

const EXCLUDE_DIRS = new Set([
  '.git',
  '.venv',
  'venv',
  'node_modules',
  '__pycache__',
  'apps',                    // desktop app + all JS/TS (+ node_modules)
  'hermes_agent.egg-info',   // build artifact
  'tests',                   // 2000+ test files — never needed at runtime
  'docs',
  'website',
  'infographic',
  'datagen-config-examples',
  'packaging',
  'release',
  'dist',
  'build',
  '.codebuddy',
])

const EXCLUDE_FILES = new Set([
  '.npmrc',
  'package-lock.json',
  '.DS_Store',
  'Thumbs.db',
  'picture_of_result.png',
  '.env',
])

/** True when any .git* dotfile or directory should be excluded. */
function isGitDotfile(name) {
  return name.startsWith('.git')  // .git, .gitignore, .gitattributes, .github, etc.
}

function shouldExcludeDir(name) {
  if (EXCLUDE_DIRS.has(name)) return true
  if (isGitDotfile(name)) return true
  if (name.startsWith('.venv')) return true
  return false
}

function shouldExcludeFile(name) {
  if (EXCLUDE_FILES.has(name)) return true
  if (name.endsWith('.pyc')) return true
  if (isGitDotfile(name)) return true
  return false
}

// ---------------------------------------------------------------------------
// Recursive copy with filter
// ---------------------------------------------------------------------------

function copyDir(srcDir, destDir) {
  if (!existsSync(srcDir)) return
  mkdirSync(destDir, { recursive: true })

  let entries
  try {
    entries = readdirSync(srcDir, { withFileTypes: true })
  } catch {
    return
  }

  for (const entry of entries) {
    const srcPath = join(srcDir, entry.name)
    const destPath = join(destDir, entry.name)

    if (entry.isDirectory()) {
      if (!shouldExcludeDir(entry.name)) {
        copyDir(srcPath, destPath)
      }
    } else if (entry.isFile()) {
      if (!shouldExcludeFile(entry.name)) {
        cpSync(srcPath, destPath)
      }
    }
    // Skip symlinks / junctions / sockets
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main() {
  console.log(`[bundle-source] source : ${REPO_ROOT}`)
  console.log(`[bundle-source] dest   : ${DEST_DIR}`)

  // Wipe previous bundle
  if (existsSync(DEST_DIR)) {
    rmSync(DEST_DIR, { recursive: true, force: true })
  }

  copyDir(REPO_ROOT, DEST_DIR)

  // Sanity checks
  const required = ['run_agent.py', 'pyproject.toml', 'cli.py']
  for (const f of required) {
    if (!existsSync(join(DEST_DIR, f))) {
      console.error(`[bundle-source] FATAL: ${f} missing from bundled source!`)
      process.exit(1)
    }
  }

  // Count bundled files
  let fileCount = 0
  function countFiles(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        countFiles(join(dir, entry.name))
      } else {
        fileCount++
      }
    }
  }
  countFiles(DEST_DIR)
  console.log(`[bundle-source] bundled ${fileCount} files`)
}

try {
  main()
} catch (err) {
  console.error(`[bundle-source] ERROR: ${err.message}`)
  process.exit(1)
}
