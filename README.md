# RepoVision - Git Repository Visualizer

This is a personal project to analyze and visualize Git repository data. It's built with SvelteKit and uses `dagre` for graph layouts.

---

## Tech Stack

-   **Framework**: SvelteKit
-   **Styling**: Tailwind CSS
-   **Git Interaction**: Node.js `child_process`
-   **Graphing**: `dagre`
-   **Development Server**: Vite

---

## Local Setup Instructions

### Prerequisites

1.  **Node.js**: v18 or higher is required.
2.  **Git**: Must be installed on your system and accessible from the command line.

### Steps to Run

1.  **Clone the repository:**
    ```sh
    git clone <your-repo-url>
    cd <repository-folder>
    ```

2.  **Install dependencies:**
    This project uses several dependencies. Install them all with:
    ```sh
    npm install
    ```

3.  **Run the development server:**
    ```sh
    npm run dev
    ```
    The application will be running at `http://localhost:5173`.

---

## To-Do List

-   [ ] **Error Handling**: Improve error messages for private or invalid repository URLs.
-   [ ] **Performance**: Optimize the interactive graph for repositories with over 500 commits, perhaps by virtualizing the nodes.
-   [ ] **File Analysis**: Add more detailed file-level analysis, such as showing who last touched a specific file.
-   [ ] **UI**: Implement loading skeletons for dashboard tabs to improve perceived performance.
-   [ ] **Cache Control**: Add a "force refresh" button to bypass the cache for a specific repository analysis.
-   [ ] **Testing**: Write unit tests for the `git-parser.ts` logic to ensure data accuracy.
-   [ ] **Contributor View**: Enhance the contributor section to show an individual's commit timeline and most frequently changed files.
-   [ ] **Date Handling**: Add a date range filter to analyze only specific periods of the repository's history.

---

## Improvements and Enhancements

This section is for bigger-picture ideas and potential future directions for the project.

* **GitHub API Integration**:
    Enrich the repository overview by fetching metadata directly from the GitHub API. This could include stars, forks, open issues, pull requests, and the repository description.

* **Advanced Visualizations**:
    Implement alternative ways to visualize the data, such as:
    * A **treemap** or **sunburst chart** to show file and directory sizes and recent churn.
    * A **code hotspot analysis** to identify files that are frequently changed by many different developers.

* **Comparison Tools**:
    Add the ability to compare two different branches or even two different repositories side-by-side to see differences in contributor activity and commit history.

* **Shareable Reports**:
    Create a feature to generate a static, shareable link to a repository's analysis report. This would allow sharing the insights without requiring others to run the analysis themselves.