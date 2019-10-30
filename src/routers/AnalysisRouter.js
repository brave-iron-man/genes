import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncAnalysisComponent } from "../components/AsyncComponent";

const AsyncAnalysisOverview = asyncAnalysisComponent(() =>
  import("../components/analysis/AnalysisOverview")
);

const AnyncDiversityAnalysis = asyncAnalysisComponent(() =>
  import("../components/analysis/DiversityAnalysis")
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
          path="/analysis/microbiologicalAnalysis/diversityAnalysis"
          exact
          component={AnyncDiversityAnalysis}
        />
        <Route
          path="/analysis/microbiologicalAnalysis/analysisSet"
          exact
          component={AnyncAnalysisSet}
        />
      </Switch>
    );
  }
}

export default AnalysisRouter;
