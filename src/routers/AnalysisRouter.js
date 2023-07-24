import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncAnalysisComponent } from "../components/AsyncComponent";

const AnyncDiversityAnalysis = asyncAnalysisComponent(() =>
  import("../components/analysis/DiversityAnalysis")
);
const AnyncTranscriptomeIndex = asyncAnalysisComponent(() =>
  import("../components/analysis/TranscriptomeIndex")
);

const AnyncAnalysisSet = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisSet")
);
const AnyncBsaAnalysis = asyncAnalysisComponent(() =>
  import("../components/analysis/BsaAnalysis")
);
const AnyncUnicellularAnalysis = asyncAnalysisComponent(() =>
  import("../components/analysis/UnicellularAnalysis")
);
const AnyncOverView = asyncAnalysisComponent(() =>
  import("../components/analysis/OverView")
);

const AsyncMetagenome = asyncAnalysisComponent(() =>
  import("../components/analysis/Metagenome")
);

const AsyncUntargeted = asyncAnalysisComponent(() =>
  import("../components/analysis/Untargeted")
);
const AsyncMacrotrans = asyncAnalysisComponent(() =>
  import("../components/analysis/Macrotrans")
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
          path="/analysis/diversityAnalysis/analysisSet"
          exact
          component={AnyncAnalysisSet}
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
      </Switch>
    );
  }
}

export default AnalysisRouter;
