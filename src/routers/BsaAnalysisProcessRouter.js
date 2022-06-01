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
const AsyncSNPdetectionAndStatistics = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/snpDetection/SNPdetectionAndStatistics")
);
const AsyncSNPcolorBody = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/snpDetection/SNPcolorBody")
);
const AsyncBasePreference = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/snpDetection/BasePreference")
);
const AsyncMutationSpectrum = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/snpDetection/MutationSpectrum")
);
const AsyncSNPnotes = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/snpDetection/SNPnotes")
);
const AsyncSNPdetectionIntroduce = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/snpDetection/SNPdetectionIntroduce")
);
const AsyncInDelDetectionAndStatistics = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/inDelDetection/InDelDetectionAndStatistics")
);
const AsyncInDelLengthDistribution = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/inDelDetection/InDelLengthDistribution")
);
const AsyncInDelnotes = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/inDelDetection/InDelnotes")
);
const AsyncInDelDetectionIntroduce = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/inDelDetection/InDelDetectionIntroduce")
);
const AsyncSNPindexCalculation = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/snpIndexAnalysis/SNPindexCalculation")
);
const AsyncSNPindexDistribution = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/snpIndexAnalysis/SNPindexDistribution")
);
const AsyncRegionalAnalysisOfTargetTraits = asyncProcessComponent(() =>
  import(
    "../components/bsaAnalysis/snpIndexAnalysis/RegionalAnalysisOfTargetTraits"
  )
);
const AsyncTargetRegionGeneGo = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/snpIndexAnalysis/TargetRegionGeneGo")
);
const AsyncTargetRegionGeneKegg = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/snpIndexAnalysis/TargetRegionGeneKegg")
);
const AsyncEDcalculation = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/edAnalysis/EDcalculation")
);
const AsyncEDdistribution = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/edAnalysis/EDdistribution")
);
const AsyncEDtarget = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/edAnalysis/EDtarget")
);
const AsyncEDTargetGo = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/edAnalysis/EDTargetGo")
);
const AsyncEDTargetKegg = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/edAnalysis/EDTargetKegg")
);
const AsyncGPScalculation = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/gpsAnalysis/GPScalculation")
);
const AsyncGPSdistribution = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/gpsAnalysis/GPSdistribution")
);
const AsyncGPSRegionalAnalysisOfTargetTraits = asyncProcessComponent(() =>
  import(
    "../components/bsaAnalysis/gpsAnalysis/GPSRegionalAnalysisOfTargetTraits"
  )
);
const AsyncGPSTargetRegionGeneGo = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/gpsAnalysis/GPSTargetRegionGeneGo")
);
const AsyncGPSTargetRegionGeneKegg = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/gpsAnalysis/GPSTargetRegionGeneKegg")
);
const AsyncMutMapCalculation = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/mutMapAnalysis/MutMapCalculation")
);
const AsyncMutMapDistribution = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/mutMapAnalysis/MutMapDistribution")
);
const AsyncMutMapTarget = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/mutMapAnalysis/MutMapTarget")
);
const AsyncMutMapTargetGo = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/mutMapAnalysis/MutMapTargetGo")
);
const AsyncMutMapTargetKegg = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/mutMapAnalysis/MutMapTargetKegg")
);
const AsyncCustomCandidateArea = asyncProcessComponent(() =>
  import(
    "../components/bsaAnalysis/candidateRegionAnalysis/CustomCandidateArea"
  )
);
const AsyncCustomCandidateGo = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/candidateRegionAnalysis/CustomCandidateGo")
);
const AsyncCustomCandidateKegg = asyncProcessComponent(() =>
  import(
    "../components/bsaAnalysis/candidateRegionAnalysis/CustomCandidateKegg"
  )
);
const AsyncTargetSitePrimer = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/candidateRegionAnalysis/TargetSitePrimer")
);
const AsyncTargetSequence = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/candidateRegionAnalysis/TargetSequence")
);
const AsyncSNPindexIntroduce = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/snpIndexAnalysis/SNPindexIntroduce")
);
const AsyncEDAnalysisIntroduce = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/edAnalysis/EDAnalysisIntroduce")
);
const AsyncGPSAnalysisIntroduce = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/gpsAnalysis/GPSAnalysisIntroduce")
);
const AsyncMutMapAnalysisIntroduce = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/mutMapAnalysis/MutMapAnalysisIntroduce")
);
const AsyncCandidateIntroduce = asyncProcessComponent(() =>
  import("../components/bsaAnalysis/candidateRegionAnalysis/CandidateIntroduce")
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
        <Route
          path="/bsaAnalysisProcess/snpDetection/SNPdetectionAndStatistics"
          exact
          component={AsyncSNPdetectionAndStatistics}
        />
        <Route
          path="/bsaAnalysisProcess/snpDetection/SNPcolorBody"
          exact
          component={AsyncSNPcolorBody}
        />
        <Route
          path="/bsaAnalysisProcess/snpDetection/basePreference"
          exact
          component={AsyncBasePreference}
        />
        <Route
          path="/bsaAnalysisProcess/snpDetection/mutationSpectrum"
          exact
          component={AsyncMutationSpectrum}
        />
        <Route
          path="/bsaAnalysisProcess/snpDetection/SNPnotes"
          exact
          component={AsyncSNPnotes}
        />
        <Route
          path="/bsaAnalysisProcess/snpDetection/SNPdetectionIntroduce"
          exact
          component={AsyncSNPdetectionIntroduce}
        />
        <Route
          path="/bsaAnalysisProcess/inDelDetection/inDelDetectionIntroduce"
          exact
          component={AsyncInDelDetectionIntroduce}
        />
        <Route
          path="/bsaAnalysisProcess/inDelDetection/inDelDetectionAndStatistics"
          exact
          component={AsyncInDelDetectionAndStatistics}
        />
        <Route
          path="/bsaAnalysisProcess/inDelDetection/inDelLengthDistribution"
          exact
          component={AsyncInDelLengthDistribution}
        />
        <Route
          path="/bsaAnalysisProcess/inDelDetection/inDelnotes"
          exact
          component={AsyncInDelnotes}
        />
        <Route
          path="/bsaAnalysisProcess/snpIndexAnalysis/snpIndexCalculation"
          exact
          component={AsyncSNPindexCalculation}
        />
        <Route
          path="/bsaAnalysisProcess/snpIndexAnalysis/snpIndexDistribution"
          exact
          component={AsyncSNPindexDistribution}
        />
        <Route
          path="/bsaAnalysisProcess/snpIndexAnalysis/regionalAnalysisOfTargetTraits"
          exact
          component={AsyncRegionalAnalysisOfTargetTraits}
        />
        <Route
          path="/bsaAnalysisProcess/snpIndexAnalysis/targetRegionGeneGo"
          exact
          component={AsyncTargetRegionGeneGo}
        />
        <Route
          path="/bsaAnalysisProcess/snpIndexAnalysis/targetRegionGeneKegg"
          exact
          component={AsyncTargetRegionGeneKegg}
        />
        <Route
          path="/bsaAnalysisProcess/edAnalysis/edCalculation"
          exact
          component={AsyncEDcalculation}
        />
        <Route
          path="/bsaAnalysisProcess/edAnalysis/edDistribution"
          exact
          component={AsyncEDdistribution}
        />
        <Route
          path="/bsaAnalysisProcess/edAnalysis/edTarget"
          exact
          component={AsyncEDtarget}
        />
        <Route
          path="/bsaAnalysisProcess/edAnalysis/edTargetGo"
          exact
          component={AsyncEDTargetGo}
        />
        <Route
          path="/bsaAnalysisProcess/edAnalysis/edTargetKegg"
          exact
          component={AsyncEDTargetKegg}
        />
        <Route
          path="/bsaAnalysisProcess/gpsAnalysis/gpsCalculation"
          exact
          component={AsyncGPScalculation}
        />
        <Route
          path="/bsaAnalysisProcess/gpsAnalysis/gpsDistribution"
          exact
          component={AsyncGPSdistribution}
        />
        <Route
          path="/bsaAnalysisProcess/gpsAnalysis/gpsRegionalAnalysisOfTargetTraits"
          exact
          component={AsyncGPSRegionalAnalysisOfTargetTraits}
        />
        <Route
          path="/bsaAnalysisProcess/gpsAnalysis/gpsTargetRegionGeneGo"
          exact
          component={AsyncGPSTargetRegionGeneGo}
        />
        <Route
          path="/bsaAnalysisProcess/gpsAnalysis/gpsTargetRegionGeneKegg"
          exact
          component={AsyncGPSTargetRegionGeneKegg}
        />
        <Route
          path="/bsaAnalysisProcess/mutMapAnalysis/mutMapCalculation"
          exact
          component={AsyncMutMapCalculation}
        />
        <Route
          path="/bsaAnalysisProcess/mutMapAnalysis/mutMapDistribution"
          exact
          component={AsyncMutMapDistribution}
        />
        <Route
          path="/bsaAnalysisProcess/mutMapAnalysis/mutMapTarget"
          exact
          component={AsyncMutMapTarget}
        />
        <Route
          path="/bsaAnalysisProcess/mutMapAnalysis/mutMapTargetGo"
          exact
          component={AsyncMutMapTargetGo}
        />
        <Route
          path="/bsaAnalysisProcess/mutMapAnalysis/mutMapTargetKegg"
          exact
          component={AsyncMutMapTargetKegg}
        />
        <Route
          path="/bsaAnalysisProcess/candidateRegionAnalysis/customCandidateArea"
          exact
          component={AsyncCustomCandidateArea}
        />
        <Route
          path="/bsaAnalysisProcess/candidateRegionAnalysis/customCandidateGo"
          exact
          component={AsyncCustomCandidateGo}
        />
        <Route
          path="/bsaAnalysisProcess/candidateRegionAnalysis/customCandidateKegg"
          exact
          component={AsyncCustomCandidateKegg}
        />
        <Route
          path="/bsaAnalysisProcess/candidateRegionAnalysis/targetSitePrimer"
          exact
          component={AsyncTargetSitePrimer}
        />
        <Route
          path="/bsaAnalysisProcess/candidateRegionAnalysis/targetSequence"
          exact
          component={AsyncTargetSequence}
        />
        <Route
          path="/bsaAnalysisProcess/snpIndexAnalysis/snpIndexIntroduce"
          exact
          component={AsyncSNPindexIntroduce}
        />
        <Route
          path="/bsaAnalysisProcess/edAnalysis/edAnalysisIntroduce"
          exact
          component={AsyncEDAnalysisIntroduce}
        />
        <Route
          path="/bsaAnalysisProcess/gpsAnalysis/gpsAnalysisIntroduce"
          exact
          component={AsyncGPSAnalysisIntroduce}
        />
        <Route
          path="/bsaAnalysisProcess/mutMapAnalysis/mutMapAnalysisIntroduce"
          exact
          component={AsyncMutMapAnalysisIntroduce}
        />
        <Route
          path="/bsaAnalysisProcess/candidateRegionAnalysis/candidateIntroduce"
          exact
          component={AsyncCandidateIntroduce}
        />
      </Switch>
    );
  }
}

export default BsaAnalysisProcessRouter;
