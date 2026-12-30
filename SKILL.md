# CodeKit

Use CodeKit for live repository navigation, search and whole-function changes. Work relative to the current session directory. Select the direct tools or implicit actions listed below according to their registration.

Start with repo_map or ast_tree. Use rg to find source hits, markdown_menu for document headings and ast_detail to resolve declarations. Follow next with offset for search and detail pages. Use node_source with the current path and node ID before editing. For node_source only, repeat the same selection with next as cursor until absent. Concatenate partial source at sourceOffset (UTF-8 bytes).

For patch, supply the entire replacement function or method. Re-read changed files and refresh stale node IDs. The host applies edits through its own read and apply_patch policy. Never retry a rejected write through another tool. A failed multi-file edit may have already changed earlier files.
