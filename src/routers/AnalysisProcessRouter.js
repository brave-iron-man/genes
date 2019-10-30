import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncProcessComponent } from "../components/AsyncComponent";

const AsyncProjectOverview = asyncProcessComponent(() =>
  import("../components/analysisProcess/ProjectOverview")
);
const AsyncSequenceIntroduce = asyncProcessComponent(() =>
  import("../components/analysisProcess/sequenceAnalysis/SequenceIntroduce")
);
const AsyncSequentialDenoising = asyncProcessComponent(() =>
  import("../components/analysisProcess/sequenceAnalysis/SequentialDenoising")
);
const AsyncSpeciesClassification = asyncProcessComponent(() =>
  import("../components/analysisProcess/sequenceAnalysis/SpeciesClassification")
);
const AsyncConstructionTrees = asyncProcessComponent(() =>
  import("../components/analysisProcess/sequenceAnalysis/ConstructionTrees")
);
const AsyncAsvOtu = asyncProcessComponent(() =>
  import("../components/analysisProcess/sequenceAnalysis/AsvOtu")
);
const AsyncCompositionIntroduce = asyncProcessComponent(() =>
  import(
    "../components/analysisProcess/compositionAnalysis/CompositionIntroduce"
  )
);
const AsyncClassifiedStatistics = asyncProcessComponent(() =>
  import(
    "../components/analysisProcess/compositionAnalysis/ClassifiedStatistics"
  )
);
const AsyncClassificationAnalysis = asyncProcessComponent(() =>
  import(
    "../components/analysisProcess/compositionAnalysis/ClassificationAnalysis"
  )
);
const AsyncClassificationTree = asyncProcessComponent(() =>
  import("../components/analysisProcess/compositionAnalysis/ClassificationTree")
);
const AsyncGraPhlAn = asyncProcessComponent(() =>
  import("../components/analysisProcess/compositionAnalysis/GraPhlAn")
);
const AsyncKrona = asyncProcessComponent(() =>
  import("../components/analysisProcess/compositionAnalysis/Krona")
);
const AsyncAlphaAnalysisIntroduce = asyncProcessComponent(() =>
  import("../components/analysisProcess/alphaAnalysis/AlphaAnalysisIntroduce")
);
const AsyncAlphaIndex = asyncProcessComponent(() =>
  import("../components/analysisProcess/alphaAnalysis/AlphaIndex")
);
const AsyncSparseCurve = asyncProcessComponent(() =>
  import("../components/analysisProcess/alphaAnalysis/SparseCurve")
);
const AsyncSpeciesAccumulationCurve = asyncProcessComponent(() =>
  import("../components/analysisProcess/alphaAnalysis/SpeciesAccumulationCurve")
);
const AsyncAbundanceGradeCurve = asyncProcessComponent(() =>
  import("../components/analysisProcess/alphaAnalysis/AbundanceGradeCurve")
);
const AsyncBetaAnalysisIntroduce = asyncProcessComponent(() =>
  import("../components/analysisProcess/betaAnalysis/BetaAnalysisIntroduce")
);
const AsyncPcoaAnalysis = asyncProcessComponent(() =>
  import("../components/analysisProcess/betaAnalysis/PcoaAnalysis")
);
const AsyncNMDSAnalysis = asyncProcessComponent(() =>
  import("../components/analysisProcess/betaAnalysis/NMDSAnalysis")
);
const AsyncUPGMA = asyncProcessComponent(() =>
  import("../components/analysisProcess/betaAnalysis/UPGMA")
);
const AsyncDifferenceAnalysis = asyncProcessComponent(() =>
  import("../components/analysisProcess/betaAnalysis/DifferenceAnalysis")
);
const AsyncAdonisAnalysis = asyncProcessComponent(() =>
  import("../components/analysisProcess/betaAnalysis/AdonisAnalysis")
);
const AsyncAnalysisIntroduce = asyncProcessComponent(() =>
  import("../components/analysisProcess/differenceAnalysis/AnalysisIntroduce")
);
const AsyncVeenComponent = asyncProcessComponent(() =>
  import("../components/analysisProcess/differenceAnalysis/VeenComponent")
);
const AsyncHeatMapComponent = asyncProcessComponent(() =>
  import("../components/analysisProcess/differenceAnalysis/HeatMapComponent")
);
const AsyncPCAComponent = asyncProcessComponent(() =>
  import("../components/analysisProcess/differenceAnalysis/PCAComponent")
);
const AsyncMetagenomeSeq = asyncProcessComponent(() =>
  import("../components/analysisProcess/differenceAnalysis/MetagenomeSeq")
);
const AsyncLEfSe = asyncProcessComponent(() =>
  import("../components/analysisProcess/differenceAnalysis/LEfSe")
);
const AsyncOPLSDA = asyncProcessComponent(() =>
  import("../components/analysisProcess/differenceAnalysis/OPLSDA")
);
const AsyncStochasticAnalysis = asyncProcessComponent(() =>
  import("../components/analysisProcess/differenceAnalysis/StochasticAnalysis")
);

class AnalysisRouter extends React.Component {
  render() {
    return (
      <Switch>
        <Route
          path="/analysisProcess/projectOverview"
          exact
          component={AsyncProjectOverview}
        />
        <Route
          path="/analysisProcess/sequenceAnalysis/sequenceIntroduce"
          exact
          component={AsyncSequenceIntroduce}
        />
        <Route
          path="/analysisProcess/sequenceAnalysis/sequentialDenoising"
          exact
          component={AsyncSequentialDenoising}
        />
        <Route
          path="/analysisProcess/sequenceAnalysis/speciesClassification"
          exact
          component={AsyncSpeciesClassification}
        />
        <Route
          path="/analysisProcess/sequenceAnalysis/constructionTrees"
          exact
          component={AsyncConstructionTrees}
        />
        <Route
          path="/analysisProcess/sequenceAnalysis/asvOtu"
          exact
          component={AsyncAsvOtu}
        />
        <Route
          path="/analysisProcess/compositionAnalysis/compositionIntroduce"
          exact
          component={AsyncCompositionIntroduce}
        />
        <Route
          path="/analysisProcess/compositionAnalysis/classifiedStatistics"
          exact
          component={AsyncClassifiedStatistics}
        />
        <Route
          path="/analysisProcess/compositionAnalysis/classificationAnalysis"
          exact
          component={AsyncClassificationAnalysis}
        />
        <Route
          path="/analysisProcess/compositionAnalysis/classificationTree"
          exact
          component={AsyncClassificationTree}
        />
        <Route
          path="/analysisProcess/compositionAnalysis/graPhlAn"
          exact
          component={AsyncGraPhlAn}
        />
        <Route
          path="/analysisProcess/compositionAnalysis/krona"
          exact
          component={AsyncKrona}
        />
        <Route
          path="/analysisProcess/alphaAnalysis/alphaAnalysisIntroduce"
          exact
          component={AsyncAlphaAnalysisIntroduce}
        />
        <Route
          path="/analysisProcess/alphaAnalysis/alphaIndex"
          exact
          component={AsyncAlphaIndex}
        />
        <Route
          path="/analysisProcess/alphaAnalysis/sparseCurve"
          exact
          component={AsyncSparseCurve}
        />
        <Route
          path="/analysisProcess/alphaAnalysis/speciesAccumulationCurve"
          exact
          component={AsyncSpeciesAccumulationCurve}
        />
        <Route
          path="/analysisProcess/alphaAnalysis/abundanceGradeCurve"
          exact
          component={AsyncAbundanceGradeCurve}
        />
        <Route
          path="/analysisProcess/BetaAnalysis/BetaAnalysisIntroduce"
          exact
          component={AsyncBetaAnalysisIntroduce}
        />
        <Route
          path="/analysisProcess/BetaAnalysis/pcoaAnalysis"
          exact
          component={AsyncPcoaAnalysis}
        />
        <Route
          path="/analysisProcess/BetaAnalysis/NMDSAnalysis"
          exact
          component={AsyncNMDSAnalysis}
        />
        <Route
          path="/analysisProcess/BetaAnalysis/UPGMA"
          exact
          component={AsyncUPGMA}
        />
        <Route
          path="/analysisProcess/BetaAnalysis/differenceAnalysis"
          exact
          component={AsyncDifferenceAnalysis}
        />
        <Route
          path="/analysisProcess/BetaAnalysis/adonisAnalysis"
          exact
          component={AsyncAdonisAnalysis}
        />
        <Route
          path="/analysisProcess/differenceAnalysis/analysisIntroduce"
          exact
          component={AsyncAnalysisIntroduce}
        />
        <Route
          path="/analysisProcess/differenceAnalysis/veen"
          exact
          component={AsyncVeenComponent}
        />
        <Route
          path="/analysisProcess/differenceAnalysis/heatMap"
          exact
          component={AsyncHeatMapComponent}
        />
        <Route
          path="/analysisProcess/differenceAnalysis/PCA"
          exact
          component={AsyncPCAComponent}
        />
        <Route
          path="/analysisProcess/differenceAnalysis/metagenomeSeq"
          exact
          component={AsyncMetagenomeSeq}
        />
        <Route
          path="/analysisProcess/differenceAnalysis/LEfSe"
          exact
          component={AsyncLEfSe}
        />
        <Route
          path="/analysisProcess/differenceAnalysis/OPLS-DA"
          exact
          component={AsyncOPLSDA}
        />
        <Route
          path="/analysisProcess/differenceAnalysis/stochasticAnalysis"
          exact
          component={AsyncStochasticAnalysis}
        />
      </Switch>
    );
  }
}

export default AnalysisRouter;
