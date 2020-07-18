import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncAnalysisComponent } from "../components/AsyncComponent";

const AsyncAnalysisOverview = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisOverview")
);

const AnyncDiversityAnalysis = asyncAnalysisComponent(() =>
  import("../components/analysis/DiversityAnalysis")
);
const AnyncTranscriptomeIndex = asyncAnalysisComponent(() =>
  import("../components/analysis/TranscriptomeIndex")
);

const AnyncAnalysisSet = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisSet")
);

class AnalysisRouter extends React.Component {
  render() {
    return (
      <Switch>
        <Route
          path="/analysis/analysisOverview"
          exact
          component={AsyncAnalysisOverview}
        />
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
        {/* <Route
          path="/analysis/microbioAnalysis/diversityAnalysis"
          exact
          component={AnyncDiversityAnalysis}
        /> */}
        <Route
          path="/analysis/diversityAnalysis/analysisSet"
          exact
          component={AnyncAnalysisSet}
        />
        {/* <Route
          path="/analysis/microbioAnalysis/analysisSet"
          exact
          component={AnyncAnalysisSet}
        /> */}
      </Switch>
    );
  }
}

export default AnalysisRouter;
