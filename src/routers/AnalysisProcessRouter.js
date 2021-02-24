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
const AsyncSequenceLengthDistr = asyncProcessComponent(() =>
  import("../components/analysisProcess/sequenceAnalysis/SequenceLengthDistr")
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
const AsyncTaxonomicTree = asyncProcessComponent(() =>
  import("../components/analysisProcess/compositionAnalysis/TaxonomicTree")
);
const AsyncPhyloTree = asyncProcessComponent(() =>
  import("../components/analysisProcess/compositionAnalysis/PhyloTree")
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
const AsyncHclust = asyncProcessComponent(() =>
  import("../components/analysisProcess/betaAnalysis/Hclust")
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
const AsyncVennComponent = asyncProcessComponent(() =>
  import("../components/analysisProcess/differenceAnalysis/VennComponent")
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
const AsyncRandomForest = asyncProcessComponent(() =>
  import("../components/analysisProcess/differenceAnalysis/RandomForest")
);
const AsyncNetworkIntroduce = asyncProcessComponent(() =>
  import("../components/analysisProcess/networkAnalysis/NetworkIntroduce")
);
const AsyncCreateNetwork = asyncProcessComponent(() =>
  import("../components/analysisProcess/networkAnalysis/CreateNetwork")
);
const AsyncVisualizeNetwork = asyncProcessComponent(() =>
  import("../components/analysisProcess/networkAnalysis/VisualizeNetwork")
);
const AsyncTopologicalIndex = asyncProcessComponent(() =>
  import("../components/analysisProcess/networkAnalysis/TopologicalIndex")
);
const AsyncDegreeDistr = asyncProcessComponent(() =>
  import("../components/analysisProcess/networkAnalysis/DegreeDistr")
);
const AsyncZipiPage = asyncProcessComponent(() =>
  import("../components/analysisProcess/networkAnalysis/ZipiPage")
);
const AsyncPotentialIntroduce = asyncProcessComponent(() =>
  import("../components/analysisProcess/potentialPrediction/PotentialIntroduce")
);
const AsyncPICRUSt2 = asyncProcessComponent(() =>
  import("../components/analysisProcess/potentialPrediction/PICRUSt2")
);
const AsyncFunctionalUnit = asyncProcessComponent(() =>
  import("../components/analysisProcess/potentialPrediction/FunctionalUnit")
);

const AsyncMetabolicPathway = asyncProcessComponent(() =>
  import("../components/analysisProcess/potentialPrediction/MetabolicPathway")
);
const AsyncMetabolicPathwayAnalysis = asyncProcessComponent(() =>
  import(
    "../components/analysisProcess/potentialPrediction/MetabolicPathwayAnalysis"
  )
);
const AsyncDifferentialPathway = asyncProcessComponent(() =>
  import(
    "../components/analysisProcess/potentialPrediction/DifferentialPathway"
  )
);

const AsyncAppendixPage = asyncProcessComponent(() =>
  import("../components/analysisProcess/AppendixPage")
);

const AsyncDocumentStructure = asyncProcessComponent(() =>
  import("../components/analysisProcess/appendixPage/DocumentStructure")
);
const AsyncQiimeDescription = asyncProcessComponent(() =>
  import("../components/analysisProcess/appendixPage/QiimeDescription")
);
const AsyncMethodExample = asyncProcessComponent(() =>
  import("../components/analysisProcess/appendixPage/MethodExample")
);
const AsyncScheduleComponent = asyncProcessComponent(() =>
  import("../components/analysisProcess/appendixPage/ScheduleComponent")
);
const AsyncMoreAnalysis = asyncProcessComponent(() =>
  import("../components/analysisProcess/appendixPage/MoreAnalysis")
);
const AsyncReferencePage = asyncProcessComponent(() =>
  import("../components/analysisProcess/ReferencePage")
);
const AsyncDownloadPage = asyncProcessComponent(() =>
  import("../components/analysisProcess/DownloadPage")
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
          path="/analysisProcess/sequenceAnalysis/sequenceLengthDistr"
          exact
          component={AsyncSequenceLengthDistr}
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
          path="/analysisProcess/compositionAnalysis/taxonomicTree"
          exact
          component={AsyncTaxonomicTree}
        />
        <Route
          path="/analysisProcess/compositionAnalysis/phyloTree"
          exact
          component={AsyncPhyloTree}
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
          path="/analysisProcess/alphaAnalysis/arare"
          exact
          component={AsyncSparseCurve}
        />
        <Route
          path="/analysisProcess/alphaAnalysis/specaccum"
          exact
          component={AsyncSpeciesAccumulationCurve}
        />
        <Route
          path="/analysisProcess/alphaAnalysis/rabund"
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
          path="/analysisProcess/BetaAnalysis/hclust"
          exact
          component={AsyncHclust}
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
          path="/analysisProcess/differenceAnalysis/venn"
          exact
          component={AsyncVennComponent}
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
          path="/analysisProcess/differenceAnalysis/randomForest"
          exact
          component={AsyncRandomForest}
        />
        <Route
          path="/analysisProcess/networkAnalysis/networkIntroduce"
          exact
          component={AsyncNetworkIntroduce}
        />
        <Route
          path="/analysisProcess/networkAnalysis/visualizeNetwork"
          exact
          component={AsyncVisualizeNetwork}
        />
        <Route
          path="/analysisProcess/networkAnalysis/createNetwork"
          exact
          component={AsyncCreateNetwork}
        />
        <Route
          path="/analysisProcess/networkAnalysis/topologicalIndex"
          exact
          component={AsyncTopologicalIndex}
        />
        <Route
          path="/analysisProcess/networkAnalysis/degreeDistr"
          exact
          component={AsyncDegreeDistr}
        />
        <Route
          path="/analysisProcess/networkAnalysis/zipiPage"
          exact
          component={AsyncZipiPage}
        />
        <Route
          path="/analysisProcess/potentialPrediction/potentialIntroduce"
          exact
          component={AsyncPotentialIntroduce}
        />
        <Route
          path="/analysisProcess/potentialPrediction/PICRUSt2"
          exact
          component={AsyncPICRUSt2}
        />
        <Route
          path="/analysisProcess/potentialPrediction/functionalBeta"
          exact
          component={AsyncFunctionalUnit}
        />
        <Route
          path="/analysisProcess/potentialPrediction/metabolicPathway"
          exact
          component={AsyncMetabolicPathway}
        />
        <Route
          path="/analysisProcess/potentialPrediction/metabolicPathwayAnalysis"
          exact
          component={AsyncMetabolicPathwayAnalysis}
        />
        <Route
          path="/analysisProcess/potentialPrediction/differentialPathway"
          exact
          component={AsyncDifferentialPathway}
        />
        <Route
          path="/analysisProcess/referencePage"
          exact
          component={AsyncReferencePage}
        />
        <Route
          path="/analysisProcess/appendixPage/documentStructure"
          exact
          component={AsyncDocumentStructure}
        />
        <Route
          path="/analysisProcess/appendixPage/qiimeDescription"
          exact
          component={AsyncQiimeDescription}
        />
        <Route
          path="/analysisProcess/appendixPage/methodExample"
          exact
          component={AsyncMethodExample}
        />
        <Route
          path="/analysisProcess/appendixPage/schedule"
          exact
          component={AsyncScheduleComponent}
        />
        <Route
          path="/analysisProcess/appendixPage/moreAnalysis"
          exact
          component={AsyncMoreAnalysis}
        />
        <Route
          path="/analysisProcess/appendixPage"
          exact
          component={AsyncAppendixPage}
        />
        <Route
          path="/analysisProcess/downloadPage"
          exact
          component={AsyncDownloadPage}
        />
      </Switch>
    );
  }
}

export default AnalysisRouter;
