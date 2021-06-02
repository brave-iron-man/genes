import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncProcessComponent } from "../components/AsyncComponent";

const AsyncTranscriptomeOverview = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/TranscriptomeOverview")
);
const AsyncRawDataIntroduce = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/rawDataQC/RawDataIntroduce")
);
const AsyncRawSummary = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/rawDataQC/RawSummary")
);
const AsyncCleanSummary = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/rawDataQC/CleanSummary")
);
const AsyncPerBaseQuality = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/rawDataQC/PerBaseQuality")
);
const AsyncPerBaseSeqContent = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/rawDataQC/PerBaseSeqContent")
);
const AsyncPerSeqQuality = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/rawDataQC/PerSeqQuality")
);
const AsyncMapStatIntroduce = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/mapStat/MapStatIntroduce")
);
const AsyncMapSummary = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/mapStat/MapSummary")
);
const AsyncMapIntroduce = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/mapQC/MapIntroduce")
);
const AsyncGeneBodyCoverage = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/mapQC/GeneBodyCoverage")
);
const AsyncSaturationComponent = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/mapQC/SaturationComponent")
);
const AsyncReadDistribution = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/mapQC/ReadDistribution")
);
const AsyncExpressionIntroduce = asyncProcessComponent(() =>
  import(
    "../components/transcriptomeProcess/expressionAnalysis/ExpressionIntroduce"
  )
);
const AsyncExpressionComponent = asyncProcessComponent(() =>
  import(
    "../components/transcriptomeProcess/expressionAnalysis/ExpressionComponent"
  )
);
const AsyncFpkmDistribution = asyncProcessComponent(() =>
  import(
    "../components/transcriptomeProcess/expressionAnalysis/FpkmDistribution"
  )
);
const AsyncGeneBiotypeStat = asyncProcessComponent(() =>
  import(
    "../components/transcriptomeProcess/expressionAnalysis/GeneBiotypeStat"
  )
);
const AsyncFpkmDensity = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/expressionAnalysis/FpkmDensity")
);
const AsyncFpkmDensityViolin = asyncProcessComponent(() =>
  import(
    "../components/transcriptomeProcess/expressionAnalysis/FpkmDensityViolin"
  )
);
const AsyncCorrelation = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/expressionAnalysis/Correlation")
);
const AsyncPCA = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/expressionAnalysis/PCA")
);
const AsyncDiffExpIntroduce = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/diffExpAnalysis/DiffIntroduce")
);
const AsyncDiffExp = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/diffExpAnalysis/DiffExp")
);
const AsyncDiffStats = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/diffExpAnalysis/DiffStats")
);
const AsyncVolcano = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/diffExpAnalysis/Volcano")
);
const AsyncHeatmap = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/diffExpAnalysis/Heatmap")
);
const AsyncHeatmapAnalysis = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/diffExpAnalysis/HeatmapAnalysis")
);
const AsyncTrend = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/diffExpAnalysis/Trend")
);
const AsyncGroupDiff = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/diffExpAnalysis/GroupDiff")
);
const AsyncGenomeCircos = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/diffExpAnalysis/GenomeCircos")
);
const AsyncPPI = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/diffExpAnalysis/PPI")
);
const AsyncExonSeq = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/diffExpAnalysis/ExonSeq")
);
const AsyncEnrichmentIntroduce = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/enrichment/EnrichmentIntroduce")
);
const AsyncGoEnrichment = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/enrichment/GoEnrichment")
);
const AsyncGoEnrichmentOther = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/enrichment/GoEnrichmentOther")
);
const AsyncKeggEnrichment = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/enrichment/KeggEnrichment")
);
const AsyncKeggEnrichmentOther = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/enrichment/KeggEnrichmentOther")
);
const AsyncStructureIntroduce = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/structure/StructureIntroduce")
);
const AsyncTranscript = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/structure/Transcript")
);
const AsyncNewTranscript = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/structure/NewTranscript")
);
const AsyncUTR = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/structure/UTR")
);
const AsyncDiffAS = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/structure/DiffAS")
);
const AsyncVariantionsIntroduce = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/variantions/VariantionsIntroduce")
);
const AsyncSNP = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/variantions/SNP")
);
const AsyncInDel = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/variantions/InDel")
);
const AsyncAnnovar = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/variantions/Annovar")
);
const AsyncVariantionStat = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/variantions/VariantionStat")
);
const AsyncTfIntroduce = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/tf/TfIntroduce")
);
const AsyncTfDistribution = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/tf/TfDistribution")
);
const AsyncDiffExpTf = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/tf/DiffExpTf")
);

const AsyncIntroductionDatabase = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/appendixPage/IntroductionDatabase")
);
const AsyncSoftwareIntroduction = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/appendixPage/SoftwareIntroduction")
);
const AsyncExplanationTerms = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/appendixPage/ExplanationTerms")
);
const AsyncCommonTerms = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/appendixPage/CommonTerms")
);
const AsyncCommonProblem = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/appendixPage/CommonProblem")
);
const AsyncTransReferencePage = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/TransReferencePage")
);
const AsyncIntelligentAnalysis = asyncProcessComponent(() =>
  import("../components/transcriptomeProcess/IntelligentAnalysis")
);

class TranscriptomeProcessRouter extends React.Component {
  render() {
    return (
      <Switch>
        <Route
          path="/transcriptomeProcess/transcriptomeOverview"
          exact
          component={AsyncTranscriptomeOverview}
        />
        <Route
          path="/transcriptomeProcess/rawDataQC/rawDataIntroduce"
          exact
          component={AsyncRawDataIntroduce}
        />
        <Route
          path="/transcriptomeProcess/rawDataQC/rawSummary"
          exact
          component={AsyncRawSummary}
        />
        <Route
          path="/transcriptomeProcess/rawDataQC/cleanSummary"
          exact
          component={AsyncCleanSummary}
        />
        <Route
          path="/transcriptomeProcess/rawDataQC/perBaseQuality"
          exact
          component={AsyncPerBaseQuality}
        />
        <Route
          path="/transcriptomeProcess/rawDataQC/perBaseSeqContent"
          exact
          component={AsyncPerBaseSeqContent}
        />
        <Route
          path="/transcriptomeProcess/rawDataQC/perSeqQuality"
          exact
          component={AsyncPerSeqQuality}
        />
        <Route
          path="/transcriptomeProcess/mapStat/mapStatIntroduce"
          exact
          component={AsyncMapStatIntroduce}
        />
        <Route
          path="/transcriptomeProcess/mapStat/mapSummary"
          exact
          component={AsyncMapSummary}
        />
        <Route
          path="/transcriptomeProcess/mapQC/mapQCIntroduce"
          exact
          component={AsyncMapIntroduce}
        />
        <Route
          path="/transcriptomeProcess/mapQC/geneBodyCoverage"
          exact
          component={AsyncGeneBodyCoverage}
        />
        <Route
          path="/transcriptomeProcess/mapQC/saturation"
          exact
          component={AsyncSaturationComponent}
        />
        <Route
          path="/transcriptomeProcess/mapQC/readDistribution"
          exact
          component={AsyncReadDistribution}
        />
        <Route
          path="/transcriptomeProcess/expressionAnalysis/expressionIntroduce"
          exact
          component={AsyncExpressionIntroduce}
        />
        <Route
          path="/transcriptomeProcess/expressionAnalysis/expression"
          exact
          component={AsyncExpressionComponent}
        />
        <Route
          path="/transcriptomeProcess/expressionAnalysis/fpkmDistribution"
          exact
          component={AsyncFpkmDistribution}
        />
        <Route
          path="/transcriptomeProcess/expressionAnalysis/geneBiotypeStat"
          exact
          component={AsyncGeneBiotypeStat}
        />
        <Route
          path="/transcriptomeProcess/expressionAnalysis/fpkmDensity"
          exact
          component={AsyncFpkmDensity}
        />
        <Route
          path="/transcriptomeProcess/expressionAnalysis/fpkmDensityViolin"
          exact
          component={AsyncFpkmDensityViolin}
        />
        <Route
          path="/transcriptomeProcess/expressionAnalysis/correlation"
          exact
          component={AsyncCorrelation}
        />
        <Route
          path="/transcriptomeProcess/expressionAnalysis/PCA"
          exact
          component={AsyncPCA}
        />
        <Route
          path="/transcriptomeProcess/diffExpAnalysis/diffExpIntroduce"
          exact
          component={AsyncDiffExpIntroduce}
        />
        <Route
          path="/transcriptomeProcess/diffExpAnalysis/diffExp"
          exact
          component={AsyncDiffExp}
        />
        <Route
          path="/transcriptomeProcess/diffExpAnalysis/diffStats"
          exact
          component={AsyncDiffStats}
        />
        <Route
          path="/transcriptomeProcess/diffExpAnalysis/volcano"
          exact
          component={AsyncVolcano}
        />
        <Route
          path="/transcriptomeProcess/diffExpAnalysis/heatmap"
          exact
          component={AsyncHeatmap}
        />
        <Route
          path="/transcriptomeProcess/diffExpAnalysis/heatmapAnalysis"
          exact
          component={AsyncHeatmapAnalysis}
        />
        <Route
          path="/transcriptomeProcess/diffExpAnalysis/trend"
          exact
          component={AsyncTrend}
        />
        <Route
          path="/transcriptomeProcess/diffExpAnalysis/groupDiffVeen"
          exact
          component={AsyncGroupDiff}
        />
        <Route
          path="/transcriptomeProcess/diffExpAnalysis/genomeCircos"
          exact
          component={AsyncGenomeCircos}
        />
        <Route
          path="/transcriptomeProcess/diffExpAnalysis/PPI"
          exact
          component={AsyncPPI}
        />
        <Route
          path="/transcriptomeProcess/diffExpAnalysis/exonDEXSeq"
          exact
          component={AsyncExonSeq}
        />
        <Route
          path="/transcriptomeProcess/enrichment/enrichmentIntroduce"
          exact
          component={AsyncEnrichmentIntroduce}
        />
        <Route
          path="/transcriptomeProcess/enrichment/goEnrichment"
          exact
          component={AsyncGoEnrichment}
        />

        <Route
          path="/transcriptomeProcess/enrichment/goEnrichmentOther"
          exact
          component={AsyncGoEnrichmentOther}
        />

        <Route
          path="/transcriptomeProcess/enrichment/keggEnrichment"
          exact
          component={AsyncKeggEnrichment}
        />
        <Route
          path="/transcriptomeProcess/enrichment/keggEnrichmentOther"
          exact
          component={AsyncKeggEnrichmentOther}
        />
        <Route
          path="/transcriptomeProcess/structure/structureIntroduce"
          exact
          component={AsyncStructureIntroduce}
        />
        <Route
          path="/transcriptomeProcess/structure/transcript"
          exact
          component={AsyncTranscript}
        />
        <Route
          path="/transcriptomeProcess/structure/newTranscript"
          exact
          component={AsyncNewTranscript}
        />
        <Route
          path="/transcriptomeProcess/structure/UTR"
          exact
          component={AsyncUTR}
        />
        <Route
          path="/transcriptomeProcess/structure/diffAS"
          exact
          component={AsyncDiffAS}
        />
        <Route
          path="/transcriptomeProcess/variantions/variantionsIntroduce"
          exact
          component={AsyncVariantionsIntroduce}
        />
        <Route
          path="/transcriptomeProcess/variantions/SNP"
          exact
          component={AsyncSNP}
        />
        <Route
          path="/transcriptomeProcess/variantions/InDel"
          exact
          component={AsyncInDel}
        />
        <Route
          path="/transcriptomeProcess/variantions/Annovar"
          exact
          component={AsyncAnnovar}
        />
        <Route
          path="/transcriptomeProcess/variantions/VariantionStat"
          exact
          component={AsyncVariantionStat}
        />
        <Route
          path="/transcriptomeProcess/tf/tfIntroduce"
          exact
          component={AsyncTfIntroduce}
        />
        <Route
          path="/transcriptomeProcess/tf/tfDistribution"
          exact
          component={AsyncTfDistribution}
        />
        <Route
          path="/transcriptomeProcess/tf/diffExpTf"
          exact
          component={AsyncDiffExpTf}
        />

        <Route
          path="/transcriptomeProcess/appendixPage/introductionDatabase"
          exact
          component={AsyncIntroductionDatabase}
        />
        <Route
          path="/transcriptomeProcess/appendixPage/softwareIntroduction"
          exact
          component={AsyncSoftwareIntroduction}
        />
        <Route
          path="/transcriptomeProcess/appendixPage/explanationTerms"
          exact
          component={AsyncExplanationTerms}
        />
        <Route
          path="/transcriptomeProcess/appendixPage/commonTerms"
          exact
          component={AsyncCommonTerms}
        />
        <Route
          path="/transcriptomeProcess/appendixPage/commonProblem"
          exact
          component={AsyncCommonProblem}
        />
        <Route
          path="/transcriptomeProcess/transReferencePage"
          exact
          component={AsyncTransReferencePage}
        />
        <Route
          path="/transcriptomeProcess/intelligentAnalysis"
          exact
          component={AsyncIntelligentAnalysis}
        />
      </Switch>
    );
  }
}

export default TranscriptomeProcessRouter;
