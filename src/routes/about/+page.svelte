<script lang="ts">
	// This page will automatically inherit the Header and Footer from +layout.svelte
</script>

<div class="max-w-4xl mx-auto py-4 sm:py-8 lg:py-12 animate-slideUp">
	<h1 class="text-4xl font-extrabold text-foreground mb-6 border-b border-border pb-3">
		About RepoVision
	</h1>

	<div class="space-y-6 text-lg text-muted-foreground">
		<p>
			RepoVision was built to offer developers and project managers a **fast, visual, and insightful** way to understand the history and health of any public Git repository. It transforms raw Git data into interactive graphs and actionable metrics.
		</p>
		
		<h2 class="text-2xl font-bold text-foreground pt-4">Our Mission</h2>
		<p>
			We aim to strip away the complexity of traditional Git clients and online viewers. Our focus is on clarity and speed, helping you answer crucial questions quickly: *Who are the key contributors?* *Where is the code changing the most?* *How is the project's health evolving?*
		</p>

		<h2 class="text-2xl font-bold text-foreground pt-4">Key Technologies</h2>
		<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
			<ul class="space-y-3">
				<li class="flex items-start space-x-3 rounded-lg p-2 bg-card/50 border border-border hover:border-primary/50 transition-colors">
					<span class="text-primary text-xl">🚀</span>
					<div class="flex-1">
                        <span class="font-medium text-foreground">SvelteKit & Svelte 5</span>
					    <p class="text-sm text-muted-foreground">Built on the bleeding edge for lightning-fast loading and reactivity.</p>
                    </div>
				</li>
				<li class="flex items-start space-x-3 rounded-lg p-2 bg-card/50 border border-border hover:border-primary/50 transition-colors">
					<span class="text-accent text-xl">💻</span>
					<div class="flex-1">
                        <span class="font-medium text-foreground">TypeScript</span>
					    <p class="text-sm text-muted-foreground">Type safety across the entire stack, from UI components to Git parsing logic.</p>
                    </div>
				</li>
			</ul>
			<ul class="space-y-3">
				<li class="flex items-start space-x-3 rounded-lg p-2 bg-card/50 border border-border hover:border-primary/50 transition-colors">
					<span class="text-primary text-xl">🎨</span>
					<div class="flex-1">
                        <span class="font-medium text-foreground">Tailwind CSS</span>
					    <p class="text-sm text-muted-foreground">Modern, utility-first styling and robust HSL-based custom theming.</p>
                    </div>
				</li>
				<li class="flex items-start space-x-3 rounded-lg p-2 bg-card/50 border border-border hover:border-primary/50 transition-colors">
					<span class="text-accent text-xl">📊</span>
					<div class="flex-1">
                        <span class="font-medium text-foreground">D3.js & Dagre</span>
					    <p class="text-sm text-muted-foreground">Powering the interactive, performant, and sophisticated commit graph visualization.</p>
                    </div>
				</li>
			</ul>
		</div>

		<h2 class="text-2xl font-bold text-foreground pt-4">Data Privacy</h2>
		<p class="bg-muted p-4 rounded-lg border border-border">
			All Git analysis is performed on the server using a shallow clone (`--depth 500`) of the public repository. We **only** process metadata (commits, branches, file stats). The clone is **immediately deleted** after analysis, and the resulting data is stored only in a temporary cache (24 hours) for performance. Your code is never persisted.
		</p>
	</div>

	<div class="mt-12 text-center">
		<a
			href="/"
			class="inline-flex items-center justify-center rounded-lg text-lg font-medium focus-ring bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 shadow-lg hover:shadow-primary/30 transition-shadow"
		>
			Start New Analysis
		</a>
	</div>
</div>