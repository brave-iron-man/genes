import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncAnalysisComponent } from "../components/AsyncComponent";

const AnyncOverView = asyncAnalysisComponent(() =>
  import("../components/analysis/OverView")
);
const AnyncDiversityAnalysis = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisPage")
);
const AnyncTranscriptomeIndex = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisPage")
);
const AnyncBsaAnalysis = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisPage")
);
const AnyncUnicellularAnalysis = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisPage")
);
const AsyncMetagenome = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisPage")
);
const AsyncUntargeted = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisPage")
);
const AsyncMacrotrans = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisPage")
);
const AsyncMicrobiome = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisPage")
);
const AsyncFunctional = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisPage")
);
const AsyncLongReadSequencing = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisPage")
);
const AsyncMetagene = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisPage")
);

class AnalysisRouter extends React.Component {
  render() {
    return (
      <Switch>
        <Route
          path="/analysis/diversityAnalysis"
          exact
          component={AnyncDiversityAnalysis}
        />
        <Route
          path="/analysis/transcriptome"
          exact
          component={AnyncTranscriptomeIndex}
        />
        <Route
          path="/analysis/bsaAnalysis"
          exact
          component={AnyncBsaAnalysis}
        />
        <Route
          path="/analysis/unicellularAnalysis"
          exact
          component={AnyncUnicellularAnalysis}
        />
        <Route path="/analysis/overView" exact component={AnyncOverView} />
        <Route path="/analysis/metagenome" exact component={AsyncMetagenome} />
        <Route path="/analysis/untargeted" exact component={AsyncUntargeted} />
        <Route path="/analysis/macrotrans" exact component={AsyncMacrotrans} />
        <Route path="/analysis/microbial" exact component={AsyncMicrobiome} />
        <Route path="/analysis/functional" exact component={AsyncFunctional} />
        <Route
          path="/analysis/longReadSequencing"
          exact
          component={AsyncLongReadSequencing}
        />
        <Route path="/analysis/metagene" exact component={AsyncMetagene} />
      </Switch>
    );
  }
}

export default AnalysisRouter;
