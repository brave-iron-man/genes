import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncProcessComponent } from "../components/AsyncComponent";

const AsyncBsaAnalysisOverview = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/BsaAnalysisOverview")
);
const AsyncDataSorting = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/dataProcessingAndQuality/DataSorting")
);
const AsyncDataFiltering = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/dataProcessingAndQuality/DataFiltering")
);
const AsyncBaseMassDistribution = asyncProcessComponent(() =>
  import(
    "../components/bsaAnalysis/dataProcessingAndQuality/BaseMassDistribution"
  )
);
const AsyncBaseErrorRateDistribution = asyncProcessComponent(() =>
  import(
    "../components/bsaAnalysis/dataProcessingAndQuality/BaseErrorRateDistribution"
  )
);
const AsyncBaseContentDistribution = asyncProcessComponent(() =>
  import(
    "../components/bsaAnalysis/dataProcessingAndQuality/BaseContentDistribution"
  )
);

class BsaAnalysisProcessRouter extends React.Component {
  render() {
    return (
      <Switch>
        <Route
          path="/bsaAnalysisProcess/bsaAnalysisOverview"
          exact
          component={AsyncBsaAnalysisOverview}
        />
        <Route
          path="/bsaAnalysisProcess/dataProcessing/dataSorting"
          exact
          component={AsyncDataSorting}
        />
        <Route
          path="/bsaAnalysisProcess/dataProcessing/dataFiltering"
          exact
          component={AsyncDataFiltering}
        />
        <Route
          path="/bsaAnalysisProcess/dataProcessing/baseMassDistribution"
          exact
          component={AsyncBaseMassDistribution}
        />
        <Route
          path="/bsaAnalysisProcess/dataProcessing/baseErrorRateDistribution"
          exact
          component={AsyncBaseErrorRateDistribution}
        />
        <Route
          path="/bsaAnalysisProcess/dataProcessing/baseContentDistribution"
          exact
          component={AsyncBaseContentDistribution}
        />
      </Switch>
    );
  }
}

export default BsaAnalysisProcessRouter;
