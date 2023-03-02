import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncComponent } from "../components/AsyncComponent";
import store from "./../redux/config/Store";

const AsyncChartOverview = asyncComponent(() =>
  import("../components/plot/ChartOverview")
);
const AsyncBoxplot = asyncComponent(() => import("../components/plot/Boxplot"));
const AsyncHeatmap = asyncComponent(() => import("../components/plot/Heatmap"));
const AsyncFlowerplot = asyncComponent(() =>
  import("../components/plot/Flowerplot")
);
const AsyncTreeplot = asyncComponent(() =>
  import("../components/plot/Treeplot")
);
const AsyncBarplot = asyncComponent(() => import("../components/plot/Barplot"));
const AsyncPieplot = asyncComponent(() => import("../components/plot/Pieplot"));
const AsyncVenn = asyncComponent(() => import("../components/plot/Venn"));
const AsyncChordplot = asyncComponent(() =>
  import("../components/plot/Chordplot")
);
const AsyncNetworkplot = asyncComponent(() =>
  import("../components/plot/Networkplot")
);
const AsyncPcaplot = asyncComponent(() => import("../components/plot/Pcaplot"));
const AsyncPca3d = asyncComponent(() => import("../components/plot/Pca3d"));
const AsyncPieNetwork = asyncComponent(() =>
  import("../components/plot/PieNetwork")
);
const AsyncMutualBoxplot = asyncComponent(() =>
  import("../components/plot/MutualBoxplot")
);
const AsyncNMDSPlot = asyncComponent(() =>
  import("../components/plot/NMDSPlot")
);
const AsyncAbundance = asyncComponent(() =>
  import("../components/plot/Abundance")
);
const AsyncAbundanceComponent = asyncComponent(() =>
  import("../components/plot/AbundanceComponent")
);
const AsyncScatterPlot = asyncComponent(() =>
  import("../components/plot/ScatterPlot")
);
const AsyncInteStripBarplot = asyncComponent(() =>
  import("../components/plot/InteStripBarplot")
);
const AsyncHeatMapPlot = asyncComponent(() =>
  import("../components/plot/HeatMapPlot")
);
const AsyncCorrelationPlot = asyncComponent(() =>
  import("../components/plot/CorrelationPlot")
);
const AsyncRdaAnalysis = asyncComponent(() =>
  import("../components/plot/RdaAnalysis")
);
const AsyncCARD = asyncComponent(() => import("../components/plot/CARD"));
const AsyncVFDB = asyncComponent(() => import("../components/plot/VFDB"));
const AsyncVolcanoPlot = asyncComponent(() =>
  import("../components/plot/VolcanoPlot")
);
const AsyncCcaAnalysis = asyncComponent(() =>
  import("../components/plot/CcaAnalysis")
);
const AsyncIntePCA = asyncComponent(() => import("../components/plot/IntePCA"));
const AsyncViolinPlot = asyncComponent(() =>
  import("../components/plot/ViolinPlot")
);
const AsyncKeggEnrichmentPlot = asyncComponent(() =>
  import("../components/plot/KeggEnrichmentPlot")
);
const AsyncGoEnrichmentPlot = asyncComponent(() =>
  import("../components/plot/GoEnrichmentPlot")
);
const AsyncRadarChart = asyncComponent(() =>
  import("../components/plot/RadarChart")
);
const AsyncAssoNetWorkPlot = asyncComponent(() =>
  import("../components/plot/AssoNetWorkPlot")
);
const AsyncPCoAEnvfit = asyncComponent(() =>
  import("../components/plot/PCoAEnvfit")
);
const AsyncSankeyPlot = asyncComponent(() =>
  import("../components/plot/SankeyPlot")
);
const AsyncSwissProtPlot = asyncComponent(() =>
  import("../components/plot/SwissProtPlot")
);
const AsyncStreamgraphChart = asyncComponent(() =>
  import("../components/plot/StreamgraphChart")
);
const AsyncCalendarHeatmap = asyncComponent(() =>
  import("../components/plot/CalendarHeatmap")
);
const AsyncFancyPie = asyncComponent(() =>
  import("../components/plot/FancyPie")
);
const AsyncWaterfallChart = asyncComponent(() =>
  import("../components/plot/WaterfallChart")
);
const AsyncArcDiagram = asyncComponent(() =>
  import("../components/plot/ArcDiagram")
);
const AsyncRadialBarChart = asyncComponent(() =>
  import("../components/plot/RadialBarChart")
);
const AsyncArcDiagramCircle = asyncComponent(() =>
  import("../components/plot/ArcDiagramCircle")
);
const AsyncHexagonPlot = asyncComponent(() =>
  import("../components/plot/HexagonPlot")
);
const AsyncBarDiagram = asyncComponent(() =>
  import("../components/plot/BarDiagram3D")
);
const AsyncSpiralHeatmap = asyncComponent(() =>
  import("../components/plot/SpiralHeatmap")
);
const AsyncCorrelation = asyncComponent(() =>
  import("../components/plot/Correlation")
);
const AsyncCirclePhyTree = asyncComponent(() =>
  import("../components/plot/IntCirEvoTree")
);
const AsyncAreaChart = asyncComponent(() =>
  import("../components/plot/AreaChart")
);
const AsyncToggleableChordDiagram = asyncComponent(() =>
  import("../components/plot/ToggleableChordDiagram")
);
const AsyncRadarArea = asyncComponent(() =>
  import("../components/plot/RadarArea")
);
const AsyncAxisBreak = asyncComponent(() =>
  import("../components/plot/AxisBreak")
);
const AsyncBarChartRace = asyncComponent(() =>
  import("../components/plot/BarChartRace")
);
const AsyncTraceSankeyPlot = asyncComponent(() =>
  import("../components/plot/TraceSankeyPlot")
);
const AsyncCylinderPlot = asyncComponent(() =>
  import("../components/plot/CylinderPlot")
);
const AsyncWordCloud = asyncComponent(() =>
  import("../components/plot/WordCloud")
);
const AsyncRadarHeatMap = asyncComponent(() =>
  import("../components/plot/RadarHeatMap")
);
const AsyncRidgeline = asyncComponent(() =>
  import("../components/plot/Ridgeline")
);
const AsyncTimeLinePlot = asyncComponent(() =>
  import("../components/plot/TimeLinePlot")
);
const AsyncDensityMap = asyncComponent(() =>
  import("../components/plot/DensityMap")
);
const AsyncErrorBarplot = asyncComponent(() =>
  import("../components/plot/ErrorBarplot")
);
const AsyncSignificanceBoxPlot = asyncComponent(() =>
  import("../components/plot/SignificanceBoxPlot")
);
const AsyncCorHeatmap = asyncComponent(() =>
  import("../components/plot/CorHeatmap")
);
const AsyncWordCloudImg = asyncComponent(() =>
  import("../components/plot/WordCloudImg")
);
const AsyncCloudRain = asyncComponent(() =>
  import("../components/plot/CloudRain")
);
const AsyncRingChart = asyncComponent(() =>
  import("../components/plot/RingChart")
);
const AsyncInteFunnelPlot = asyncComponent(() =>
  import("../components/plot/InteFunnelPlot")
);
const AsyncVerticalLollipop = asyncComponent(() =>
  import("../components/plot/VerticalLollipop")
);
const AsyncLineConfidenceInterval = asyncComponent(() =>
  import("../components/plot/LineConfidenceInterval")
);
const AsyncMatchstickPlot = asyncComponent(() =>
  import("../components/plot/MatchstickPlot")
);
const AsyncDumbbellPlot = asyncComponent(() =>
  import("../components/plot/DumbbellPlot")
);
const AsyncPyramidPlot = asyncComponent(() =>
  import("../components/plot/PyramidPlot")
);
const AsyncInteSunPlot = asyncComponent(() =>
  import("../components/plot/InteSunPlot")
);
const AsyncHighBoxplot = asyncComponent(() =>
  import("../components/plot/HighBoxplot")
);
const AsyncNtgaleRosePlot = asyncComponent(() =>
  import("../components/plot/NtgaleRosePlot")
);
const AsyncRadialBarPlot = asyncComponent(() =>
  import("../components/plot/RadialBarPlot")
);
const AsyncBubblePlot = asyncComponent(() =>
  import("../components/plot/BubblePlot")
);
const AsyncRectangleTreePlot = asyncComponent(() =>
  import("../components/plot/RectangleTreePlot")
);
const AsyncSectorPlot = asyncComponent(() =>
  import("../components/plot/SectorPlot")
);
const AsyncMultiBubblePlot = asyncComponent(() =>
  import("../components/plot/MultiBubblePlot")
);
const AsyncLineHistPlot = asyncComponent(() =>
  import("../components/plot/LineHistPlot")
);
const AsyncBulletPlot = asyncComponent(() =>
  import("../components/plot/BulletPlot")
);
const AsyncParallelPlot = asyncComponent(() =>
  import("../components/plot/ParallelPlot")
);
const AsyncROCPlot = asyncComponent(() => import("../components/plot/ROCPlot"));

const AsyncPodViolin = asyncComponent(() =>
  import("../components/plot/PodViolin")
);
const AsyncSwarmPlot = asyncComponent(() =>
  import("../components/plot/SwarmPlot")
);
const AsyncUniaxBubblePlot = asyncComponent(() =>
  import("../components/plot/UniaxBubblePlot")
);
const AsyncSurfacePlot = asyncComponent(() =>
  import("../components/plot/SurfacePlot")
);
const AsyncDensityPlot = asyncComponent(() =>
  import("../components/plot/DensityPlot")
);
const AsyncGroupBoxPlot = asyncComponent(() =>
  import("../components/plot/GroupBoxPlot")
);
const AsyncChrCircos = asyncComponent(() =>
  import("../components/plot/ChrCircos")
);
const AsyncCirHeatmap = asyncComponent(() =>
  import("../components/plot/CirHeatmap")
);
const AsyncGroupCirHeatmap = asyncComponent(() =>
  import("../components/plot/GroupCirHeatmap")
);
const AsyncSpeciesCircos = asyncComponent(() =>
  import("../components/plot/SpeciesCircos")
);
const AsyncNetHeatmap = asyncComponent(() =>
  import("../components/plot/NetHeatmap")
);
const AsyncTrendAnalysis = asyncComponent(() =>
  import("../components/plot/TrendAnalysis")
);
const AsyncGSEA = asyncComponent(() => import("../components/plot/GSEA"));
const AsyncDiffVenn = asyncComponent(() =>
  import("../components/plot/DiffVenn")
);
const AsyncDiffStat = asyncComponent(() =>
  import("../components/plot/DiffStat")
);

const AsyncUpSet = asyncComponent(() => import("../components/plot/UpSet"));

const AsyncVariWidthBarplot = asyncComponent(() =>
  import("../components/plot/VariWidthBarplot")
);
const AsyncGeneDensityPlot = asyncComponent(() =>
  import("../components/plot/GeneDensityPlot.jsx")
);

const AsyncManhattanPlot = asyncComponent(() =>
  import("../components/plot/ManhattanPlot.jsx")
);
// 交互花瓣
const AsyncflowerPlott = asyncComponent(() =>
  import("../components/plot/flowerPlott.jsx")
);

const AsynchclustPlott = asyncComponent(() =>
  import("../components/plot/hclustPlott.jsx")
);

const AsyncLineRegPlot = asyncComponent(() =>
  import("../components/plot/LineRegPlot")
);
const AsyncRingPlot = asyncComponent(() =>
  import("../components/plot/RingPlot")
);
const AsyncErrorLinePlot = asyncComponent(() =>
  import("../components/plot/ErrorLinePlot")
);
const AsyncPosNegBarplot = asyncComponent(() =>
  import("../components/plot/PosNegBarplot")
);
const AsyncNonLineRegPlot = asyncComponent(() =>
  import("../components/plot/NonLineRegPlot")
);
const AsyncLineChart = asyncComponent(() =>
  import("../components/plot/LineChart")
);
const AsyncCircleStackPlot = asyncComponent(() =>
  import("../components/plot/CircleStackPlot")
);
const AsyncPolarScatter = asyncComponent(() =>
  import("../components/plot/PolarScatter")
);
const AsyncColorBubblePlot = asyncComponent(() =>
  import("../components/plot/ColorBubblePlot")
);
const AsyncMultiAngleRadar = asyncComponent(() =>
  import("../components/plot/MultiAngleRadar")
);
const AsyncStepPlot = asyncComponent(() =>
  import("../components/plot/StepPlot")
);
const AsyncNestBarPlot = asyncComponent(() =>
  import("../components/plot/NestBarPlot")
);
const AsyncRectangleBoxPlot = asyncComponent(() =>
  import("../components/plot/RectangleBoxPlot")
);
const AsyncPriSecPiePlot = asyncComponent(() =>
  import("../components/plot/PriSecPiePlot")
);
const AsyncParetoPlot = asyncComponent(() =>
  import("../components/plot/ParetoPlot")
);
const AsyncRoundStackBarPlot = asyncComponent(() =>
  import("../components/plot/RoundStackBarPlot")
);
const AsyncGanttPlot = asyncComponent(() =>
  import("../components/plot/GanttPlot")
);
const AsyncPolarBoxPlot = asyncComponent(() =>
  import("../components/plot/PolarBoxPlot")
);
const AsyncWafflePlot = asyncComponent(() =>
  import("../components/plot/WafflePlot")
);
const AsyncColFacetPlot = asyncComponent(() =>
  import("../components/plot/ColFacetPlot")
);
const AsyncRingBarPlot = asyncComponent(() =>
  import("../components/plot/RingBarPlot")
);
const AsyncRadarAreaPlot = asyncComponent(() =>
  import("../components/plot/RadarAreaPlot")
);
const AsyncBackgroundBarplot = asyncComponent(() =>
  import("../components/plot/BackgroundBarplot")
);
const AsyncProvincialBubbleMap = asyncComponent(() =>
  import("../components/plot/ProvincialBubbleMap")
);
const AsyncStackAreaPlot = asyncComponent(() =>
  import("../components/plot/StackAreaPlot")
);
const AsyncHorizontalGroupBarPlot = asyncComponent(() =>
  import("../components/plot/HorizontalGroupBarPlot")
);
const AsyncVerticalGroupBarPlot = asyncComponent(() =>
  import("../components/plot/VerticalGroupBarPlot")
);
const AsyncGOEnrichFactor = asyncComponent(() =>
  import("../components/plot/GOEnrichFactor")
);
const AsyncDiffExp = asyncComponent(() => import("../components/plot/DiffExp"));
const AsyncStaticVolcano = asyncComponent(() =>
  import("../components/plot/StaticVolcano")
);
const AsyncPPIPlot = asyncComponent(() => import("../components/plot/PPIPlot"));
const AsyncGOEnrichCirclePlot = asyncComponent(() =>
  import("../components/plot/GOEnrichCirclePlot")
);
const AsyncInterHeatmapBar = asyncComponent(() =>
  import("../components/plot/InterHeatmapBar")
);

class ChartRouter extends React.Component {
  render() {
    return (
      <Switch>
        <Route
          path="/chart/chartOverview"
          exact
          component={AsyncChartOverview}
        />
        <Route path="/chart/BoxPlot" exact component={AsyncBoxplot} />
        <Route path="/chart/HeatMap" exact component={AsyncHeatmap} />
        <Route path="/chart/FlowerPlot" exact component={AsyncFlowerplot} />
        <Route path="/chart/TreePlot" exact component={AsyncTreeplot} />
        <Route path="/chart/BarPlot" exact component={AsyncBarplot} />
        <Route path="/chart/PiePlot" exact component={AsyncPieplot} />
        <Route path="/chart/VennPlot" exact component={AsyncVenn} />
        <Route path="/chart/ChordPlot" exact component={AsyncChordplot} />
        <Route path="/chart/NetWorkPlot" exact component={AsyncNetworkplot} />
        <Route path="/chart/PCAPlot" exact component={AsyncPcaplot} />
        <Route path="/chart/PCA3DPlot" exact component={AsyncPca3d} />
        <Route path="/chart/PieNetWorkPlot" exact component={AsyncPieNetwork} />
        <Route path="/chart/MutuBoxPlot" exact component={AsyncMutualBoxplot} />
        <Route path="/chart/NMDSPlot" exact component={AsyncNMDSPlot} />
        <Route path="/chart/AbundancePlot" exact component={AsyncAbundance} />
        <Route path="/chart/ScatterPlot" exact component={AsyncScatterPlot} />
        <Route
          path="/chart/InteAbundancePlot"
          exact
          component={AsyncAbundanceComponent}
        />
        <Route
          path="/chart/InteStripBarplot"
          exact
          component={AsyncInteStripBarplot}
        />
        <Route path="/chart/InteHeatMap" exact component={AsyncHeatMapPlot} />
        <Route
          path="/chart/InteCorMap"
          exact
          component={AsyncCorrelationPlot}
        />
        <Route path="/chart/RDA" exact component={AsyncRdaAnalysis} />
        <Route path="/chart/VFDB" exact component={AsyncVFDB} />
        <Route path="/chart/CARD" exact component={AsyncCARD} />
        <Route path="/chart/Volcano" exact component={AsyncVolcanoPlot} />
        <Route path="/chart/CCA" exact component={AsyncCcaAnalysis} />
        <Route path="/chart/IntePCA" exact component={AsyncIntePCA} />
        <Route path="/chart/ViolinPlot" exact component={AsyncViolinPlot} />
        <Route
          path="/chart/KEGGenrich"
          exact
          component={AsyncKeggEnrichmentPlot}
        />
        <Route path="/chart/GOenrich" exact component={AsyncGoEnrichmentPlot} />
        <Route path="/chart/InteRadar" exact component={AsyncRadarChart} />
        <Route
          path="/chart/AssoNetWorkPlot"
          exact
          component={AsyncAssoNetWorkPlot}
        />
        <Route path="/chart/PCoAEnvfit" exact component={AsyncPCoAEnvfit} />
        <Route path="/chart/SankeyPlot" exact component={AsyncSankeyPlot} />
        <Route path="/chart/SwissProt" exact component={AsyncSwissProtPlot} />
        <Route
          path="/chart/StreamGraph"
          exact
          component={AsyncStreamgraphChart}
        />
        <Route
          path="/chart/CalendarPlot"
          exact
          component={AsyncCalendarHeatmap}
        />
        <Route path="/chart/PlateletsPie" exact component={AsyncFancyPie} />
        <Route
          path="/chart/InteWaterfallPlot"
          exact
          component={AsyncWaterfallChart}
        />
        <Route path="/chart/ArcDiagram" exact component={AsyncArcDiagram} />
        <Route
          path="/chart/RadarBarPlot"
          exact
          component={AsyncRadialBarChart}
        />
        <Route
          path="/chart/CircleCorPlot"
          exact
          component={AsyncArcDiagramCircle}
        />
        <Route
          path="/chart/HexagonHeatmap"
          exact
          component={AsyncHexagonPlot}
        />
        <Route path="/chart/TDBarPlot" exact component={AsyncBarDiagram} />
        <Route
          path="/chart/SpiralHeatmap"
          exact
          component={AsyncSpiralHeatmap}
        />
        <Route path="/chart/CorPlot" exact component={AsyncCorrelation} />
        <Route
          path="/chart/CirclePhyTree"
          exact
          component={AsyncCirclePhyTree}
        />
        <Route path="/chart/InteAreaPlot" exact component={AsyncAreaChart} />
        <Route
          path="/chart/ActiveChordPlot"
          exact
          component={AsyncToggleableChordDiagram}
        />
        <Route path="/chart/PolarAreaPlot" exact component={AsyncRadarArea} />
        <Route
          path="/chart/InteBreakBarplot"
          exact
          component={AsyncAxisBreak}
        />
        <Route path="/chart/RaceBarplot" exact component={AsyncBarChartRace} />
        <Route path="/chart/InteWordCloud" exact component={AsyncWordCloud} />
        <Route
          path="/chart/InteOriHeatmap"
          exact
          component={AsyncRadarHeatMap}
        />
        <Route
          path="/chart/TraceSankeyPlot"
          exact
          component={AsyncTraceSankeyPlot}
        />
        <Route path="/chart/CylinderPlot" exact component={AsyncCylinderPlot} />
        <Route
          path="/chart/InteLayerAreaPlot"
          exact
          component={AsyncRidgeline}
        />
        <Route path="/chart/TimeLinePlot" exact component={AsyncTimeLinePlot} />
        <Route path="/chart/ErrorBarplot" exact component={AsyncErrorBarplot} />
        <Route path="/chart/ComDensityPlot" exact component={AsyncDensityMap} />
        <Route
          path="/chart/SigBoxplot"
          exact
          component={AsyncSignificanceBoxPlot}
        />
        <Route path="/chart/CorHeatmap" exact component={AsyncCorHeatmap} />
        <Route path="/chart/WordCloud" exact component={AsyncWordCloudImg} />
        <Route path="/chart/CloudRain" exact component={AsyncCloudRain} />
        <Route path="/chart/InteRingPlot" exact component={AsyncRingChart} />
        <Route
          path="/chart/InteFunnelPlot"
          exact
          component={AsyncInteFunnelPlot}
        />
        <Route
          exact
          path="/chart/VerticalLollipop"
          component={AsyncVerticalLollipop}
        />
        <Route
          exact
          path="/chart/InteConfLine"
          component={AsyncLineConfidenceInterval}
        />
        <Route
          exact
          path="/chart/MatchstickPlot"
          component={AsyncMatchstickPlot}
        />
        <Route exact path="/chart/DumbbellPlot" component={AsyncDumbbellPlot} />
        <Route
          exact
          path="/chart/PyramidDiagram"
          component={AsyncPyramidPlot}
        />
        <Route exact path="/chart/HighBoxplot" component={AsyncHighBoxplot} />
        <Route exact path="/chart/InteSunPlot" component={AsyncInteSunPlot} />
        <Route exact path="/chart/BubblePlot" component={AsyncBubblePlot} />
        <Route
          exact
          path="/chart/NtgaleRosePlot"
          component={AsyncNtgaleRosePlot}
        />
        <Route
          exact
          path="/chart/RadialBarPlot"
          component={AsyncRadialBarPlot}
        />
        <Route
          exact
          path="/chart/RectangleTreePlot"
          component={AsyncRectangleTreePlot}
        />
        <Route exact path="/chart/SectorPlot" component={AsyncSectorPlot} />
        <Route
          exact
          path="/chart/MultiBubblePlot"
          component={AsyncMultiBubblePlot}
        />
        <Route exact path="/chart/LineHistPlot" component={AsyncLineHistPlot} />
        <Route exact path="/chart/BulletPlot" component={AsyncBulletPlot} />
        <Route exact path="/chart/ParallelPlot" component={AsyncParallelPlot} />
        <Route exact path="/chart/ROCPlot" component={AsyncROCPlot} />
        <Route exact path="/chart/PodsViolinPlot" component={AsyncPodViolin} />
        <Route exact path="/chart/Surface3DPlot" component={AsyncSurfacePlot} />
        <Route exact path="/chart/DensityPlot" component={AsyncDensityPlot} />
        <Route exact path="/chart/SwarmPlot" component={AsyncSwarmPlot} />
        <Route
          exact
          path="/chart/UniaxBubblePlot"
          component={AsyncUniaxBubblePlot}
        />
        <Route exact path="/chart/GroupBoxPlot" component={AsyncGroupBoxPlot} />
        <Route exact path="/chart/LineRegPlot" component={AsyncLineRegPlot} />
        <Route exact path="/chart/ChrCircos" component={AsyncChrCircos} />
        <Route exact path="/chart/CirHeatmap" component={AsyncCirHeatmap} />
        <Route
          exact
          path="/chart/GroupCirHeatmap"
          component={AsyncGroupCirHeatmap}
        />
        <Route
          exact
          path="/chart/SpeciesCircos"
          component={AsyncSpeciesCircos}
        />
        <Route exact path="/chart/NetHeatmap" component={AsyncNetHeatmap} />
        <Route
          exact
          path="/chart/TrendAnalysis"
          component={AsyncTrendAnalysis}
        />
        <Route exact path="/chart/GSEA" component={AsyncGSEA} />
        <Route exact path="/chart/DiffVenn" component={AsyncDiffVenn} />
        <Route exact path="/chart/DiffStat" component={AsyncDiffStat} />
        <Route exact path="/chart/UpSet" component={AsyncUpSet} />

        <Route
          exact
          path="/chart/VariWidthBarplot"
          component={AsyncVariWidthBarplot}
        />
        <Route
          exact
          path="/chart/GeneDensityPlot"
          component={AsyncGeneDensityPlot}
        />

        <Route
          exact
          path="/chart/ManhattanPlot"
          component={AsyncManhattanPlot}
        />

        {/* 交互花瓣flowerPlott */}
        <Route exact path="/chart/flowerPlott" component={AsyncflowerPlott} />

        <Route exact path="/chart/hclustPlott" component={AsynchclustPlott} />

        <Route exact path="/chart/RingPlot" component={AsyncRingPlot} />
        <Route
          exact
          path="/chart/ErrorLinePlot"
          component={AsyncErrorLinePlot}
        />
        <Route
          exact
          path="/chart/PosNegBarplot"
          component={AsyncPosNegBarplot}
        />
        <Route
          exact
          path="/chart/NonLineRegPlot"
          component={AsyncNonLineRegPlot}
        />
        <Route exact path="/chart/LineChart" component={AsyncLineChart} />
        <Route
          exact
          path="/chart/CircleStackPlot"
          component={AsyncCircleStackPlot}
        />
        <Route
          exact
          path="/chart/PolarScatterPlot"
          component={AsyncPolarScatter}
        />
        <Route
          exact
          path="/chart/ColorBubblePlot"
          component={AsyncColorBubblePlot}
        />
        <Route
          exact
          path="/chart/MultiAngleRadar"
          component={AsyncMultiAngleRadar}
        />
        <Route exact path="/chart/StepPlot" component={AsyncStepPlot} />
        <Route exact path="/chart/NestBarPlot" component={AsyncNestBarPlot} />
        <Route
          exact
          path="/chart/RectangleBoxPlot"
          component={AsyncRectangleBoxPlot}
        />
        <Route
          exact
          path="/chart/PriSecPiePlot"
          component={AsyncPriSecPiePlot}
        />
        <Route exact path="/chart/ParetoPlot" component={AsyncParetoPlot} />
        <Route
          exact
          path="/chart/RoundStackBarPlot"
          component={AsyncRoundStackBarPlot}
        />
        <Route exact path="/chart/GanttPlot" component={AsyncGanttPlot} />
        <Route exact path="/chart/PolarBoxPlot" component={AsyncPolarBoxPlot} />
        <Route exact path="/chart/WafflePlot" component={AsyncWafflePlot} />
        <Route exact path="/chart/ColFacetPlot" component={AsyncColFacetPlot} />
        <Route exact path="/chart/RingBarPlot" component={AsyncRingBarPlot} />
        <Route
          exact
          path="/chart/RadarAreaPlot"
          component={AsyncRadarAreaPlot}
        />
        <Route
          exact
          path="/chart/BackgroundBarplot"
          component={AsyncBackgroundBarplot}
        />
        <Route
          exact
          path="/chart/StackAreaPlot"
          component={AsyncStackAreaPlot}
        />
        <Route
          exact
          path="/chart/HorizontalGroupBarPlot"
          component={AsyncHorizontalGroupBarPlot}
        />
        <Route
          exact
          path="/chart/VerticalGroupBarPlot"
          component={AsyncVerticalGroupBarPlot}
        />
        <Route
          exact
          path="/chart/ProvincialBubbleMap"
          component={AsyncProvincialBubbleMap}
        />
        <Route
          exact
          path="/chart/GOEnrichFactor"
          component={AsyncGOEnrichFactor}
        />
        <Route exact path="/chart/DiffExp" component={AsyncDiffExp} />
        <Route
          exact
          path="/chart/StaticVolcano"
          component={AsyncStaticVolcano}
        />
        <Route exact path="/chart/PPIPlot" component={AsyncPPIPlot} />
        <Route
          exact
          path="/chart/GOEnrichCirclePlot"
          component={AsyncGOEnrichCirclePlot}
        />
        <Route
          exact
          path="/chart/InterHeatmapBar"
          component={AsyncInterHeatmapBar}
        />
      </Switch>
    );
  }
}

export default ChartRouter;
