<script lang="ts">
    import { analyticsStore, updateAnalytics } from '$lib/stores/analytics';
    import type { Commit, Contributor } from '$lib/types';
    import AnimatedStat from './animated-stat.svelte';
    import AnimatedList from './animated-list.svelte'; // Import AnimatedList
    interface Props {
        commits: Commit[];
        contributors: Contributor[];
    }

    let { commits, contributors } = $props();

    $effect(() => {
        updateAnalytics(commits, contributors);
    });
    const metrics = $derived($analyticsStore);

    // --- Helper function to map extensions to intentional icons/symbols ---
    function getExtensionIcon(extension: string): string {
        switch (extension.toLowerCase()) {
            case 'ts':
            case 'tsx':
                return 'TS'; // TypeScript - Blue Square/TS text
            case 'js':
            case 'jsx':
                return 'JS'; // JavaScript - Yellow Circle/JS text
            case 'css':
            case 'scss':
            case 'sass':
                return '#'; // Hashtag/Pound for CSS selector syntax
            case 'html':
            case 'htm':
                return '<>'; // HTML tags
            case 'md':
            case 'markdown':
                return 'M'; // M for Markdown
            case 'json':
            case 'yaml':
            case 'yml':
                return '{ }'; // Brackets for data structure
            case 'svelte':
                return 'S'; // S for Svelte
            case 'lock':
            case 'json':
                return '🔒'; // Lock for package-lock
            default:
                return '📄'; // Generic file
        }
    }

    // Function to get a color class for the icon text
    function getIconColor(extension: string): string {
        switch (extension.toLowerCase()) {
            case 'ts':
            case 'tsx':
                return 'text-blue-500 font-bold';
            case 'js':
            case 'jsx':
                return 'text-yellow-500 font-bold';
            case 'svelte':
                return 'text-orange-500 font-bold';
            case 'css':
            case 'scss':
            case 'sass':
                return 'text-purple-500';
            default:
                return 'text-muted-foreground';
        }
    }
    // --- END UPDATED ---
</script>

{#if metrics}
    <div class="space-y-6 animate-slideUp">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6 hover-lift">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-lg font-semibold text-foreground">Repository Health</h3>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <div class="relative w-full h-2 bg-muted rounded-full overflow-hidden mb-2">
                    <div class="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500" style="width: {metrics.healthScore}%"></div>
                </div>
                <p class="text-3xl font-bold text-primary">{metrics.healthScore}/100</p>
                <p class="text-sm text-muted-foreground mt-2">
                    {#if metrics.healthScore >= 80}
                        Excellent repository health
                    {:else if metrics.healthScore >= 60}
                        Good repository health
                    {:else if metrics.healthScore >= 40}
                        Fair 
                        repository health
                    {:else}
                        Needs improvement
                    {/if}
                </p>
            </div>

            <div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6 hover-lift">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-lg font-semibold text-foreground">Code Quality</h3>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                </div>
                <div class="relative w-full h-2 bg-muted rounded-full overflow-hidden mb-2">
                    <div class="h-full bg-gradient-to-r from-accent to-primary transition-all duration-500" style="width: {metrics.codeQualityScore}%"></div>
                </div>
                <p class="text-3xl font-bold text-accent">{metrics.codeQualityScore}/100</p>
                <p class="text-sm text-muted-foreground mt-2">Based on contributor diversity and activity</p>
            </div>
        </div>

        <div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6">
            <h3 class="text-lg font-semibold text-foreground mb-4">Commit Metrics</h3>
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                <AnimatedStat label="Total Commits" value={metrics.commitMetrics.totalCommits} icon="" />
                <AnimatedStat label="Avg/Day" value={metrics.commitMetrics.averageCommitsPerDay.toFixed(1)} icon="" />
                <AnimatedStat label="Avg/Week" value={metrics.commitMetrics.averageCommitsPerWeek.toFixed(1)} icon="" />
                <AnimatedStat label="Peak Day" value={metrics.commitMetrics.peakCommitDay} icon="" />
                <AnimatedStat label="Peak Hour" value={`${metrics.commitMetrics.peakCommitHour}:00`} icon="" />
            </div>
        </div>

        <div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6">
            <h3 class="text-lg font-semibold text-foreground mb-4">Contributor Metrics</h3>
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                <AnimatedStat label="Total Contributors" value={metrics.contributorMetrics.contributorGrowth} icon="" />
                <AnimatedStat label="Active Contributors" value={metrics.contributorMetrics.activeContributors} icon="" />
                <AnimatedStat label="Inactive Contributors" value={metrics.contributorMetrics.inactiveContributors} icon="" />
                <AnimatedStat label="Avg Commits/Contributor" value={metrics.contributorMetrics.averageCommitsPerContributor.toFixed(1)} icon="" />
                <AnimatedStat 
                    label="Bus Factor (90%)" 
                    value={metrics.contributorMetrics.busFactor}
                    color={metrics.contributorMetrics.busFactor < 2 ? 'warning' : 'success'}
                    icon=""
                />
            </div>
        </div>

        {#if metrics.fileMetrics.fileTypeBreakdown.length > 0}
        <div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6">
            <h3 class="text-lg font-semibold text-foreground mb-4">Top File Type Activity</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <AnimatedStat label="Files Tracked" value={metrics.fileMetrics.totalFiles} icon="" />

                <div class="md:col-span-2">
                    <AnimatedList 
                        items={metrics.fileMetrics.fileTypeBreakdown.map(stat => ({
                            id: stat.extension,
                            // Passed as raw HTML string
                            label: `<span class="${getIconColor(stat.extension)} text-xl">${getExtensionIcon(stat.extension)}</span> ${stat.extension.toUpperCase()}`,
                            value: `${stat.count.toLocaleString()} changes`,
                            icon: '',
                        }))}
                        animated={false}
                    />
                    <p class="text-xs text-muted-foreground mt-2">Showing top 10 file types by change count.</p>
                </div>
            </div>
        </div>
        {/if}
        <div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6">
            <h3 class="text-lg font-semibold text-foreground mb-4">Code Churn Analysis</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="p-4 bg-muted rounded-lg">
                    <p class="text-sm text-muted-foreground mb-2">Average Code Churn per Commit</p>
                    <p class="text-2xl font-bold text-primary">{metrics.commitMetrics.codeChurnRate.toFixed(0)}</p>
                    <p class="text-xs text-muted-foreground mt-1">lines changed per commit</p>
                </div>
                <div class="p-4 bg-muted rounded-lg">
                    <p class="text-sm text-muted-foreground mb-2">Commit Velocity</p>
                    <p class="text-2xl font-bold text-accent">{metrics.commitMetrics.commitVelocity.toFixed(2)}</p>
                    <p class="text-xs text-muted-foreground mt-1">commits per day</p>
                </div>
            </div>
        </div>
    </div>
{/if}