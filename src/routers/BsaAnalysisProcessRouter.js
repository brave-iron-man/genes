import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncProcessComponent } from "../components/AsyncComponent";

const AsyncDataProcessingIntroduce = asyncProcessComponent(() =>
  import(
    "../components/bsaAnalysis/dataProcessingAndQuality/DataProcessingIntroduce"
  )
);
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
const AsyncComparativeAnalysisIntroduce = asyncProcessComponent(() =>
  import(
    "../components/bsaAnalysis/comparativeAnalysis/ComparativeAnalysisIntroduce"
  )
);
const AsyncGenomeSorting = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/comparativeAnalysis/GenomeSorting")
);
const AsyncComparisonResultStatistics = asyncProcessComponent(() =>
  import(
    "../components/bsaAnalysis/comparativeAnalysis/ComparisonResultStatistics"
  )
);
const AsyncComparisonDepth = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/comparativeAnalysis/ComparisonDepth")
);

class BsaAnalysisProcessRouter extends React.Component {
  render() {
    return (
      <Switch>
        <Route
          path="/bsaAnalysisProcess/dataProcessing/dataProcessingIntroduce"
          exact
          component={AsyncDataProcessingIntroduce}
        />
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
        <Route
          path="/bsaAnalysisProcess/comparativeAnalysis/genomeSorting"
          exact
          component={AsyncGenomeSorting}
        />
        <Route
          path="/bsaAnalysisProcess/comparativeAnalysis/comparisonResultStatistics"
          exact
          component={AsyncComparisonResultStatistics}
        />
        <Route
          path="/bsaAnalysisProcess/comparativeAnalysis/comparisonDepth"
          exact
          component={AsyncComparisonDepth}
        />
        <Route
          path="/bsaAnalysisProcess/comparativeAnalysis/comparativeAnalysisIntroduce"
          exact
          component={AsyncComparativeAnalysisIntroduce}
        />
      </Switch>
    );
  }
}

export default BsaAnalysisProcessRouter;
