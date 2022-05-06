import React from "react";
import { Collapse, Icon, Table, message, Tooltip } from "antd";
import { Link } from "react-router-dom";
import { dataReorganization, formatDate } from "../../utils/tableMethods";
import {
  handleFetchGet,
  handleFetchPostJson,
  handleFetchPut,
  handleFetchDelete
} from "../../request/request";
import { IconFont } from "../common/IconFontComponent";
import {
  projectColumns,
  titleDataBsa,
  first_data,
  customPanelStyle,
  icon_style,
  icon_style_title,
  router_obj_bsa,
  software_columns,
  software_data,
  commonTerm_data,
  commonTerm_columns,
  commonTerms_data1,
  commonTerms_columns1,
  commonTerms_columns3,
  commonTerms_data3,
  transReferenceList
} from "../analysisProcess/printPreviewData";
import "../../style/printPreview";
import api from "../../fetch/bsaAnalysisApi";

const apiType = {
  tec_bsaAnalysis: api.bsa_inner,
  bsaAnalysis: api.project_info,
  com_bsaAnalysis: api.share_project
};
const appendixPage_one = require("../../image/appendixPage-one.png");
const appendixPage_two = require("../../image/appendixPage-two.png");
const appendixPage_three = require("../../image/appendixPage-three.png");
const appendixPage_four = require("../../image/appendixPage-four.png");
const appendixPage_five = require("../../image/appendixPage-five.png");
const introduce_first = require("../../image/introduce-first.png");
const introduce_second = require("../../image/introduce-second.png");
const introduce_third = require("../../image/introduce-third.png");
const introduce_fourth = require("../../image/introduce-fourth.png");
const { Panel } = Collapse;
class BsaPrintPreview extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      first_data: first_data,
      titleDataBsa: titleDataBsa,
      rawSummary_table: [],
      rawSummary_columns: [],
      cleanSummary_table: [],
      cleanSummary_columns: [],
      mapSummary_table: [],
      mapSummary_columns: [],
      expression_table: [],
      expression_columns: [],
      fpkmDistribution_table: [],
      fpkmDistribution_columns: [],
      geneBiotypeStat_table: [],
      geneBiotypeStat_columns: [],
      correlation_table: [],
      correlation_columns: [],
      PCA_table: [],
      PCA_columns: [],
      diffExp_table: [],
      diffExp_columns: [],
      diffStats_table: [],
      diffStats_columns: [],
      heatmap_table: [],
      heatmap_columns: [],
      trend_table: [],
      trend_columns: [],
      venn_table: [],
      venn_columns: [],
      PPI_table: [],
      PPI_columns: [],
      exonDEXSeq_table: [],
      exonDEXSeq_columns: [],
      goEnrichment_table: [],
      goEnrichment_columns: [],
      keggEnrichment_table: [],
      keggEnrichment_columns: [],
      newTranscript_table: [],
      newTranscript_columns: [],
      diffAS_table: [],
      diffAS_columns: [],
      SNP_table: [],
      SNP_columns: [],
      InDel_table: [],
      InDel_columns: [],
      annovar_table: [],
      annovar_columns: [],
      variantionStat_table: [],
      variantionStat_columns: [],
      tfDistribution_table: [],
      tfDistribution_columns: [],
      diffExpTf_table: [],
      diffExpTf_columns: [],

      perBaseQuality_img: [],
      perBaseSeqContent_img: [],
      perSeqQuality_img: [],
      geneBodyCoverage_img: [],
      saturation_img: [],
      readDistribution_img: [],
      expression_img: [],
      fpkmDistribution_img: [],
      fpkmDensity_img: [],
      correlation_img: [],
      PCA_img: [],
      diffStats_img: [],
      volcano_img: [],
      heatmap_img: [],
      trend_img: [],
      venn_img: [],
      genomeCircos_img: [],
      PPI_img: [],
      exonDEXSeq_img: [],
      goEnrichment_img: [],
      keggEnrichment_img: [],
      newTranscript_img: [],
      diffAS_img: [],
      SNP_img: [],
      InDel_img: [],
      annovar_img: [],
      variantionStat_img: [],
      tfDistribution_img: [],
      diffExpTf_img: [],

      type: "",
      project_id: "",
      download_loading: false
    };
  }

  componentDidMount() {
    const hiddenProperty =
      "hidden" in document
        ? "hidden"
        : "webkitHidden" in document
        ? "webkitHidden"
        : "mozHidden" in document
        ? "mozHidden"
        : null;

    const visibilityChangeEvent = hiddenProperty.replace(
      /hidden/i,
      "visibilitychange"
    );
    const onVisibilityChange = () => {
      if (!document[hiddenProperty]) {
        if (localStorage.getItem("documentHiddenBsa") == "false") {
          window.location.reload();
        }
      } else {
        localStorage.setItem("documentHiddenBsa", true);
      }
    };
    document.addEventListener(visibilityChangeEvent, onVisibilityChange);

    /***
     *
     *
     ***/
    const nodeList = document.querySelectorAll(".details-contents-body-title"),
      nodeListId = [];
    window.onscroll = () => {
      this.scrollHandle();
    };
    nodeList.forEach(item => {
      nodeListId.push(item.getAttribute("id"));
    });
    this.state.nodeListId = nodeListId;
    this.state.type = location.search.split("&")[1].split("=")[1];
    this.state.project_id = location.search.split("&")[0].split("=")[1];

    let param = { project_id: this.state.project_id, type: this.state.type };
    const { first_data } = this.state;
    handleFetchPostJson(apiType[param.type], param).then(({ data }) => {
      if (data.code === 2000) {
        first_data[0]["detail"] = data.project_info.project_id;
        first_data[1]["detail"] = data.project_info.contract_id;
        first_data[2]["detail"] = data.project_info.iproject_id;
        first_data[3]["detail"] = data.project_info.project_name;
        first_data[4]["detail"] = data.project_info.project_class;
        first_data[5]["detail"] = data.project_info.project_type;
        first_data[6]["detail"] = data.project_info.project_endtime
          ? formatDate(new Date(data.project_info.project_endtime))
          : "--";

        this.setState({
          first_data
        });
      } else {
        message.error(data.message);
      }
    });
    this.getPageInfo();
  }

  scrollHandle() {
    const rightContents = document.querySelector(".right-contents");
    if (rightContents !== null) {
      let scrollY = window.scrollY,
        { nodeListId, titleDataBsa } = this.state;
      this.state.scrollY = scrollY;
      for (let i = 0, length = nodeListId.length; i < length; i++) {
        let nodes = document.querySelector(`#${nodeListId[i]}`);
        if (
          Number.parseInt(nodes.offsetTop) - scrollY < 200 &&
          Number.parseInt(nodes.offsetTop) - scrollY >= 0
        ) {
          if (
            nodes.id === "project_detail" ||
            nodes.id === "analysis_process"
          ) {
            const project_detail = document.querySelector(".project_detail"),
              analysis_process = document.querySelector(".analysis_process");
            if (nodes.id === "project_detail") {
              project_detail.style.cssText = "color:rgba(29,106,242,1)";
              analysis_process.style.cssText = "color:rgba(0,0,0,0.6)";
            } else {
              project_detail.style.cssText = "color:rgba(0,0,0,0.6)";
              analysis_process.style.cssText = "color:rgba(29,106,242,1)";
            }
            for (let j = 0; j < titleDataBsa.length; j++) {
              for (let n = 0; n < titleDataBsa[j].children.length; n++) {
                titleDataBsa[j].children[n]["color"] = "rgba(0,0,0,0.6)";
              }
            }
            if (
              analysis_process.getBoundingClientRect().top - 94 <= 40 ||
              project_detail.getBoundingClientRect().top - 94 <= 40
            ) {
              analysis_process.scrollIntoView({
                block: "center"
              });
            }
          } else {
            const project_detail = document.querySelector(".project_detail"),
              analysis_process = document.querySelector(".analysis_process"),
              height =
                document.querySelector(".right-contents").offsetHeight - 50;

            project_detail.style.cssText = "color:rgba(0,0,0,0.6)";
            analysis_process.style.cssText = "color:rgba(0,0,0,0.6)";

            if (
              document.querySelector(`.${nodes.id}`).offsetTop > height ||
              document.querySelector(`.${nodes.id}`).getBoundingClientRect()
                .top -
                94 <=
                40
            ) {
              document
                .querySelector(`.${nodes.id}`)
                .scrollIntoView({ block: "center" });
            }
            for (let j = 0; j < titleDataBsa.length; j++) {
              for (let n = 0; n < titleDataBsa[j].children.length; n++) {
                if (nodes.id === titleDataBsa[j].children[n].key) {
                  titleDataBsa[j].children[n]["color"] = "rgba(29,106,242,1)";
                } else {
                  titleDataBsa[j].children[n]["color"] = "rgba(0,0,0,0.6)";
                }
              }
            }
          }

          this.setState({
            titleDataBsa: titleDataBsa
          });
        }
      }
    }
  }

  scrollClick = value => {
    const nodeItem = document.querySelector(`#${value}`);
    window.scrollTo({
      top: nodeItem.offsetTop - 75,
      behavior: "instant"
    });
  };

  getPageInfo = () => {
    handleFetchGet(
      `reports/${
        location.search.split("&")[0]
      }&user_name=${localStorage.getItem("userName")}&analysis_type=bsa`
    ).then(res => {
      if (res.data.code === 2000) {
        console.log(res.data);
        return false;
        let dataSource = res.data.data;
        let rawSummary = dataReorganization(
          dataSource["1_rawDataQC"]["1.1_rawSummary"].table_data || [],
          false
        );
        let cleanSummary = dataReorganization(
          dataSource["1_rawDataQC"]["1.2_cleanSummary"].table_data || [],
          false
        );
        let mapSummary = dataReorganization(
          dataSource["2_mapStat"]["2.1_mapSummary"].table_data || [],
          false
        );
        let expression = dataReorganization(
          dataSource["4_expression"]["4.1_expression"].table_data || [],
          false
        );
        let fpkmDistribution = dataReorganization(
          dataSource["4_expression"]["4.2_fpkmDistribution"].table_data || [],
          false
        );
        let geneBiotypeStat = dataReorganization(
          dataSource["4_expression"]["4.3_geneBiotypeStat"].table_data || [],
          false
        );
        let correlation = dataReorganization(
          dataSource["4_expression"]["4.5_correlation"].table_data || [],
          false
        );
        let PCA = dataReorganization(
          dataSource["4_expression"]["4.6_PCA"].table_data || [],
          false
        );
        let diffExp = dataReorganization(
          dataSource["5_diffExp"]["5.1_diffExp"].table_data || [],
          false
        );
        let diffStats = dataReorganization(
          dataSource["5_diffExp"]["5.2_diffStats"].table_data || [],
          false
        );
        let heatmap = dataReorganization(
          dataSource["5_diffExp"]["5.4_heatmap"].table_data || [],
          false
        );
        let trend = dataReorganization(
          dataSource["5_diffExp"]["5.5_trend"].table_data || [],
          false
        );
        let venn = dataReorganization(
          dataSource["5_diffExp"]["5.6_venn"].table_data || [],
          false
        );
        let PPI = dataReorganization(
          dataSource["5_diffExp"]["5.8_PPI"].table_data || [],
          false
        );
        let exonDEXSeq = dataReorganization(
          dataSource["5_diffExp"]["5.9_exonDEXSeq"].table_data || [],
          false
        );
        let goEnrichment = dataReorganization(
          dataSource["6_enrichment"]["6.1_goEnrichment"].table_data || [],
          false
        );
        let keggEnrichment = dataReorganization(
          dataSource["6_enrichment"]["6.2_keggEnrichment"].table_data || [],
          false
        );

        let newTranscript = dataReorganization(
          dataSource["7_structure"]["7.2_newTranscript"].table_data || [],
          false
        );
        let diffAS = dataReorganization(
          dataSource["7_structure"]["7.4_diffAS"].table_data || [],
          false
        );

        let SNP = dataReorganization(
          dataSource["8_variantions"]["8.1_SNP"].table_data || [],
          false
        );
        let InDel = dataReorganization(
          dataSource["8_variantions"]["8.2_InDel"].table_data || [],
          false
        );
        let annovar = dataReorganization(
          dataSource["8_variantions"]["8.3_annovar"].table_data || [],
          false
        );
        let variantionStat = dataReorganization(
          dataSource["8_variantions"]["8.4_variantionStat"].table_data || [],
          false
        );
        let tfDistribution = dataReorganization(
          dataSource["9_tf"]["9.1_tfDistribution"].table_data || [],
          false
        );
        let diffExpTf = dataReorganization(
          dataSource["9_tf"]["9.2_diffExpTf"].table_data || [],
          false
        );
        /***
         *
         *
         *
         ***/
        let perBaseQuality_img =
          dataSource["1_rawDataQC"]["1.3_perBaseQuality"].image_list || [];
        let perBaseSeqContent_img =
          dataSource["1_rawDataQC"]["1.4_perBaseSeqContent"].image_list || [];
        let perSeqQuality_img =
          dataSource["1_rawDataQC"]["1.5_perSeqQuality"].image_list || [];
        let geneBodyCoverage_img =
          dataSource["3_mapQC"]["3.1_geneBodyCoverage"].image_list || [];
        let saturation_img =
          dataSource["3_mapQC"]["3.2_saturation"].image_list || [];
        let readDistribution_img =
          dataSource["3_mapQC"]["3.3_readDistribution"].image_list || [];
        let expression_img =
          dataSource["4_expression"]["4.1_expression"].image_list || [];
        let fpkmDistribution_img =
          dataSource["4_expression"]["4.2_fpkmDistribution"].image_list || [];
        let fpkmDensity_img =
          dataSource["4_expression"]["4.4_fpkmDensity"].image_list || [];
        let correlation_img =
          dataSource["4_expression"]["4.5_correlation"].image_list || [];
        let PCA_img = dataSource["4_expression"]["4.6_PCA"].image_list || [];
        let diffStats_img =
          dataSource["5_diffExp"]["5.2_diffStats"].image_list || [];
        let volcano_img =
          dataSource["5_diffExp"]["5.3_volcano"].image_list || [];
        let heatmap_img =
          dataSource["5_diffExp"]["5.4_heatmap"].image_list || [];
        let trend_img = dataSource["5_diffExp"]["5.5_trend"].image_list || [];
        let venn_img = dataSource["5_diffExp"]["5.6_venn"].image_list || [];
        let genomeCircos_img =
          dataSource["5_diffExp"]["5.7_genomeCircos"].image_list || [];
        let PPI_img = dataSource["5_diffExp"]["5.8_PPI"].image_list || [];
        let exonDEXSeq_img =
          dataSource["5_diffExp"]["5.9_exonDEXSeq"].image_list || [];
        let goEnrichment_img =
          dataSource["6_enrichment"]["6.1_goEnrichment"].image_list || [];
        let keggEnrichment_img =
          dataSource["6_enrichment"]["6.2_keggEnrichment"].image_list || [];
        let newTranscript_img =
          dataSource["7_structure"]["7.2_newTranscript"].image_list || [];
        let diffAS_img =
          dataSource["7_structure"]["7.4_diffAS"].image_list || [];
        let SNP_img = dataSource["8_variantions"]["8.1_SNP"].image_list || [];
        let InDel_img =
          dataSource["8_variantions"]["8.2_InDel"].image_list || [];
        let annovar_img =
          dataSource["8_variantions"]["8.3_annovar"].image_list || [];
        let variantionStat_img =
          dataSource["8_variantions"]["8.4_variantionStat"].image_list || [];
        let tfDistribution_img =
          dataSource["9_tf"]["9.1_tfDistribution"].image_list || [];
        let diffExpTf_img =
          dataSource["9_tf"]["9.2_diffExpTf"].image_list || [];

        this.setState({
          rawSummary_table: rawSummary.data,
          rawSummary_columns: rawSummary.columns,
          cleanSummary_table: cleanSummary.data,
          cleanSummary_columns: cleanSummary.columns,
          mapSummary_table: mapSummary.data,
          mapSummary_columns: mapSummary.columns,
          expression_table: expression.data,
          expression_columns: expression.columns,
          fpkmDistribution_table: fpkmDistribution.data,
          fpkmDistribution_columns: fpkmDistribution.columns,
          geneBiotypeStat_table: geneBiotypeStat.data,
          geneBiotypeStat_columns: geneBiotypeStat.columns,
          correlation_table: correlation.data,
          correlation_columns: correlation.columns,
          PCA_table: PCA.data,
          PCA_columns: PCA.columns,
          diffExp_table: diffExp.data,
          diffExp_columns: diffExp.columns,
          diffStats_table: diffStats.data,
          diffStats_columns: diffStats.columns,
          heatmap_table: heatmap.data,
          heatmap_columns: heatmap.columns,
          trend_table: trend.data,
          trend_columns: trend.columns,
          venn_table: venn.data,
          venn_columns: venn.columns,
          PPI_table: PPI.data,
          PPI_columns: PPI.columns,
          exonDEXSeq_table: exonDEXSeq.data,
          exonDEXSeq_columns: exonDEXSeq.columns,
          goEnrichment_table: goEnrichment.data,
          goEnrichment_columns: goEnrichment.columns,
          keggEnrichment_table: keggEnrichment.data,
          keggEnrichment_columns: keggEnrichment.columns,
          newTranscript_table: newTranscript.data,
          newTranscript_columns: newTranscript.columns,
          diffAS_table: diffAS.data,
          diffAS_columns: diffAS.columns,
          SNP_table: SNP.data,
          SNP_columns: SNP.columns,
          InDel_table: InDel.data,
          InDel_columns: InDel.columns,
          annovar_table: annovar.data,
          annovar_columns: annovar.columns,
          variantionStat_table: variantionStat.data,
          variantionStat_columns: variantionStat.columns,
          tfDistribution_table: tfDistribution.data,
          tfDistribution_columns: tfDistribution.columns,
          diffExpTf_table: diffExpTf.data,
          diffExpTf_columns: diffExpTf.columns,

          perBaseQuality_img: perBaseQuality_img,
          perBaseSeqContent_img: perBaseSeqContent_img,
          perSeqQuality_img: perSeqQuality_img,
          geneBodyCoverage_img: geneBodyCoverage_img,
          saturation_img: saturation_img,
          readDistribution_img: readDistribution_img,
          expression_img: expression_img,
          fpkmDistribution_img: fpkmDistribution_img,
          fpkmDensity_img: fpkmDensity_img,
          correlation_img: correlation_img,
          PCA_img: PCA_img,
          diffStats_img: diffStats_img,
          volcano_img: volcano_img,
          heatmap_img: heatmap_img,
          trend_img: trend_img,
          venn_img: venn_img,
          genomeCircos_img: genomeCircos_img,
          PPI_img: PPI_img,
          exonDEXSeq_img: exonDEXSeq_img,
          goEnrichment_img: goEnrichment_img,
          keggEnrichment_img: keggEnrichment_img,
          newTranscript_img: newTranscript_img,
          diffAS_img: diffAS_img,
          SNP_img: SNP_img,
          InDel_img: InDel_img,
          annovar_img: annovar_img,
          variantionStat_img: variantionStat_img,
          tfDistribution_img: tfDistribution_img,
          diffExpTf_img: diffExpTf_img
        });
      } else {
        message.error("生成报告失败");
      }
    });
  };

  printClick = () => {
    const html = document.querySelector("#left-contents");
    if (html == null) {
      message.info("下载失败");
      return;
    }
    const xml = new XMLSerializer().serializeToString(html);
    this.setState({
      download_loading: true
    });
    handleFetchPut("reports/", {
      dom: xml,
      toc: titleDataBsa,
      analysis_type: "bsa"
    }).then(res => {
      this.setState({
        download_loading: false
      });
      if (res.data.code === 2000) {
        window.location.href = res.data.file_url;
      } else {
        message.error("下载失败！");
      }
    });
  };

  deleteClick = value => {
    handleFetchDelete(`reports/?oss_key=${value}`).then(res => {
      if (res.data.code === 2000) {
        this.getPageInfo();
      } else {
        message.error("删除失败！");
      }
    });
  };

  directTo = (parent, child) => {
    sessionStorage.setItem(
      "menuChangebsaAnalysisProcess",
      JSON.stringify([parent])
    );
    sessionStorage.setItem("bsaAnalysisProcess", child);
    window.open(`bsaAnalysisProcess/${parent}/${child}`);
  };

  downloadReport = () => {
    handleFetchPostJson(`imdiv/down_report/`, {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data.code === 2000) {
        window.location.href = res.data.return_url;
      } else {
        message.error("下载失败！");
      }
    });
  };

  render() {
    const { titleDataBsa, first_data, download_loading } = this.state;

    return (
      <div className="print-preview-container" id="print-preview-container">
        <div className="top-title">
          <Link to="/">
            <div className="logo-container">
              <IconFont
                icon="icon-logo_white"
                style={{ color: "#1D6AF2", fontSize: 24 }}
              />
            </div>
          </Link>
          <span className="center-text">BSA分析报告</span>

          {download_loading ? (
            <span className="print-report">
              <Icon type="sync" spin style={{ fontSize: "20px" }} /> 正在生成...
            </span>
          ) : (
            <Tooltip placement="bottom" title="导出报告">
              <span onClick={this.printClick} className="print-report">
                <Icon
                  type="printer"
                  className="print-report-detail"
                  style={{ color: "#999999", position: "relative", top: "5px" }}
                />
              </span>
            </Tooltip>
          )}
          <Tooltip placement="bottom" title="下载文件">
            <span className="print-down" onClick={this.downloadReport}>
              <IconFont
                icon="icon-line_download"
                style={{ fontSize: 26, fonteWeight: 500 }}
              />
            </span>
          </Tooltip>
        </div>
        <div className="top-height"></div>
        <div className="body-content">
          <div className="content-container">
            <div className="left-contents" id="left-contents">
              <div className="left-detail-container" id="page-break">
                <h1 className="title-tips">1.项目整体流程概况</h1>
                <div className="details-contents">
                  <h3
                    className="details-contents-title details-contents-body-title"
                    id="project_detail"
                  >
                    项目信息
                  </h3>
                  <div className="details-contents-body">
                    <Table
                      columns={projectColumns}
                      dataSource={first_data}
                      bordered
                      pagination={false}
                      showHeader={false}
                      rowKey={(record, index) => `tableKey${index}`}
                    />
                  </div>
                </div>
                <div className="details-contents">
                  <h3
                    className="details-contents-title details-contents-body-title"
                    id="analysis_process"
                  >
                    分析流程
                  </h3>
                  <div className="details-contents-body">
                    <p>
                      首先对原始下机数据（Raw
                      Data）进行过滤，将过滤后得到的高质量序列(Clean
                      Data)比对到该物种的参考基因组上。根据比对结果，计算每个基因的表达量。在此基础上，进一步对样品进行表达差异分析、富集分析和聚类分析。对比对上的
                      Reads 进行拼接，还原出转录本序列。
                    </p>

                    <div className="image-container">
                      <img
                        src={require("../../image/analysis-process1.png")}
                        alt=""
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="left-detail-container" id="page-break">
                <h1 className="title-tips">2.项目分析结果</h1>
                <div className="details-contents">
                  <h2 className="details-contents-title">2.1 数据处理与质控</h2>
                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="first_node_one"
                    >
                      数据整理
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.dataProcessing.parent,
                            router_obj_bsa.dataProcessing.child_first
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        样品经过上机测序，得到图像文件，由测序平台自带软件进行转化，生成
                        FASTQ 的原始数据（Raw
                        Data），即下机数据。我们对每个样品的下机数据（Raw
                        Data）分别进行统计，包括样品名、 Q30
                        、模糊碱基所占百分比、以及 Q20(%) 和 Q30(%) 。
                      </p>

                      {this.state.rawSummary_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">数据整理表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.rawSummary_columns}
                              dataSource={this.state.rawSummary_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Sample：样品名 Reads No.：Reads总数 Bases(bp)：
                            碱基总数 Q30
                            (bp)：碱基识别准确率在99.9%以上的碱基总数
                            N(%)：模糊碱基所占百分比
                            Q20(%)：碱基识别准确率在99%以上的碱基所占百分比
                            Q30(%)：碱基识别准确率在99.9%以上的碱基所占百分比
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="first_node_two"
                    >
                      数据过滤
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.dataProcessing.parent,
                            router_obj_bsa.dataProcessing.child_second
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        测序数据包含一些带接头 、低质量的
                        Reads，这些序列会对后续的信息分析造成很大的干扰，因此需要对测序数据进行进一步过滤。数据过滤的标准主要包括：
                      </p>
                      <p>
                        1）采用 Cutadapt 去除 3'
                        端的接头，去除的部分与已知接头有至少 10 bp Overlap
                        （AGATCGGAAG），允许 20% 碱基错配；
                      </p>
                      <p>2）去除平均质量分数低于 Q20 的 Reads；</p>
                      {this.state.cleanSummary_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">数据过滤表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.cleanSummary_columns}
                              dataSource={this.state.cleanSummary_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Sample：样品名 Clean Reads No：高质量序列read数
                            Clean Data (bp)：高质量序列碱基数 Clean Reads %：
                            高质量序列 reads 占测序 reads 的百分比 Clean Data
                            %： 高质量序列碱基占测序碱基的百分比
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="first_node_three"
                    >
                      碱基平均质量分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.dataProcessing.parent,
                            router_obj_bsa.dataProcessing.child_third
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        测序错误率受测序仪本身、测序试剂、样品等多个因素共同影响。
                        对于 RNASeq 技术，测序错误率分布具有两个特点：
                      </p>
                      <p>
                        1）测序错误率会随着测序序列的长度增加而升高，这是由测序过程中化学试剂的消耗导致的，是
                        Illumina 高通量测序平台都具有的特征；
                      </p>
                      <p>
                        2）前6个碱基的位置（即建库过程中反转录所需要的随机引物的长度）也会发生较高的测序错误率，这种错误是由随机引物和
                        RNA 模板的不完全结合引起的。
                      </p>
                      <p>
                        我们用测序数据的单碱基质量分布图评价单个位置的碱基质量。一般而言，Reads
                        的 5’端和
                        3’端的碱基质量较低，中间部分的碱基质量较高。大部分序列的碱基质量在20以上，代表测序质量较好。
                      </p>

                      <div className="image-details">
                        {this.state.perBaseQuality_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.perBaseQuality_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.perBaseQuality_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标是 Reads
                            中碱基位置（5’-&gt;3’），纵坐标是对应位点碱基 Q 值。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="first_node_four"
                    >
                      碱基平均错误率分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.dataProcessing.parent,
                            router_obj_bsa.dataProcessing.child_fourth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        碱基含量分布一般用于检测有无AT、GC分离现象。对于RNASeq来说，鉴于序列打断的随机性和G/C、A/T含量分别相等的原则，理论上每个测序循环中的GC含量相等、AT含量相等(如果是链特异性建库，可能会出现AT分离和/或GC分离)，且在整个测序过程基本稳定不变，呈水平线。但在现有的高通量测序技术中，反转录合成
                        cDNA
                        时所用的6bp的随机引物会引起前几个位置的核苷酸组成存在一定的偏好性，这种波动属于正常情况。
                      </p>

                      <div className="image-details">
                        {this.state.perBaseSeqContent_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.perBaseSeqContent_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.perBaseSeqContent_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标是 Reads
                            中碱基位置(5’-&gt;3’)，纵坐标是该位点某碱基所占的比例统计。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="first_node_five"
                    >
                      碱基含量分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.dataProcessing.parent,
                            router_obj_bsa.dataProcessing.child_fifth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        Reads
                        平均质量分布主要用来检测测序数据的平均质量分布情况。峰尖代表主体
                        Reads
                        测序质量，峰宽表示整体测序质量分布，较大峰宽或者前拖尾峰表示测序数据的部分数据质量偏低，峰尖对应值较低表明整体测序结果较差，如果没有峰尖，则表示
                        Reads 整体质量很好。
                      </p>
                      <div className="image-details">
                        {this.state.perSeqQuality_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.perSeqQuality_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.perSeqQuality_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            Reads质量分布图，横坐标表示 Reads
                            的平均质量，纵坐标为对应平均质量值的 Reads 数目。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="details-contents" id="page-break">
                  <h2 className="details-contents-title">2.2 比对分析</h2>
                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="second_node_one"
                    >
                      基因组整理
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.comparativeAnalysis.parent,
                            router_obj_bsa.comparativeAnalysis.child_first
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        使用TopHat2的升级版HISAT2（http://ccb.jhu.edu/software/hisat2/index.shtml)
                        软件将过滤后的 Reads
                        比对到参考基因组上。HISAT2使用改进的BWT算法具有更快的速度并且资源占用较少。
                        HISAT2比对时，对于非链特异性文库使用默认参数，链特异性文库需要指定文库类型（即first
                        使用--rna-strandness RF，second
                        使用--rna-strandnessFR）。若参考基因组选择合适，且相关实验不存在污染，测序序列的
                        Mapping
                        比例一般会高于70%。Mapping比例较低时的原因可能是：无
                      </p>
                      <p>
                        1）参考基因组组装不好，或者所测物种与参考基因组的亲缘关系较远；
                      </p>
                      <p>
                        2）样品的特殊前处理或者相对于参考基因组此样品本身的变异太大，导致
                        Mapping Rate 相对较低。
                      </p>
                      {this.state.mapSummary_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">对比结果统计表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.mapSummary_columns}
                              dataSource={this.state.mapSummary_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Sample：样品 Clean Reads：用于比对的序列总数 Total
                            Mapped：比对上参考基因组的序列总数，百分比为 Total
                            Mapped / Clean Reads Multiple
                            Mapped：比对到多个位置的序列总数，百分比为 Multiple
                            Mapped / Total Mapped Uniquely
                            Mapped：只比对到一个位置的序列总数，百分比为
                            Uniquely Mapped / Total Mapped
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="second_node_two"
                    >
                      比对结果统计
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.comparativeAnalysis.parent,
                            router_obj_bsa.comparativeAnalysis.child_second
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        Reads
                        平均质量分布主要用来检测测序数据的平均质量分布情况。峰尖代表主体
                        Reads
                        测序质量，峰宽表示整体测序质量分布，较大峰宽或者前拖尾峰表示测序数据的部分数据质量偏低，峰尖对应值较低表明整体测序结果较差，如果没有峰尖，则表示
                        Reads 整体质量很好。
                      </p>
                      <div className="image-details">
                        {this.state.perSeqQuality_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.perSeqQuality_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.perSeqQuality_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            Reads质量分布图，横坐标表示 Reads
                            的平均质量，纵坐标为对应平均质量值的 Reads 数目。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="second_node_three"
                    >
                      比对深度和覆盖度结果统计
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.comparativeAnalysis.parent,
                            router_obj_bsa.comparativeAnalysis.child_third
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        Reads
                        平均质量分布主要用来检测测序数据的平均质量分布情况。峰尖代表主体
                        Reads
                        测序质量，峰宽表示整体测序质量分布，较大峰宽或者前拖尾峰表示测序数据的部分数据质量偏低，峰尖对应值较低表明整体测序结果较差，如果没有峰尖，则表示
                        Reads 整体质量很好。
                      </p>
                      <div className="image-details">
                        {this.state.perSeqQuality_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.perSeqQuality_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.perSeqQuality_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            Reads质量分布图，横坐标表示 Reads
                            的平均质量，纵坐标为对应平均质量值的 Reads 数目。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="details-contents" id="page-break">
                  <h2 className="details-contents-title">2.3 SNP检测</h2>
                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="third_node_one"
                    >
                      SNP检测及统计
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.snpDetection.parent,
                            router_obj_bsa.snpDetection.child_first
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        展示每个样品所有基因的5'到3'区域上序列覆盖情况，用于评估测序结果的均一性（或是否有偏向性)。理想条件下，Reads在所有表达的基因上的分布应该呈现均一化分布。
                      </p>
                      <div className="image-details">
                        {this.state.geneBodyCoverage_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.geneBodyCoverage_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.geneBodyCoverage_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标为单个基因的碱基长度占总碱基长度的百分比，0表示基因的5'端,100表示基因的3'端；纵坐标为比对到所有基因的横轴位置上相应区间内的序列条数的总和。图中体现了所有基因覆盖情况的叠加结果，曲线中每个点的纵坐标表示所有基因在该相对比例位置上所有序列的数量；曲线反映了测序所得序列是否在基因上均匀分布。若无明显偏向锋，则说明测序无偏向性。{" "}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="third_node_two"
                    >
                      SNP染色体上的分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.snpDetection.parent,
                            router_obj_bsa.snpDetection.child_second
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        我们使用RSeQC分析表达量饱和度，即：对测序结果按
                        5%，10%，15%...100%的比例进行抽样，对不同的抽样比例分别计算所有基因表达量（即每个基因计算
                        20次），然后与实际表达量（假设 100%
                        抽样情况下得出的为实际表达量）进行比较，获得相对误差。
                      </p>
                      <p>
                        饱和度分析主要目的是评估所测数据量是否足够用于正确计算基因表达量。理论上在较少数据量情况下基因的表达量与实际表达量偏差较大，而当数据量达到饱和阈值后，数据量再增长，基因表达量也近乎不变，此时基因表达量不再受数据量的影响。
                      </p>

                      <div className="image-details">
                        {this.state.saturation_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.saturation_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.saturation_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标是重采样的比率，纵坐标为该比率下基因的表达量与实际表达量的相对误差。基因按表达量水平被划入四个组中，Q1：表达量水平居于倒数25%的基因；Q2：表达量水平居于倒数25%-50%的基因；Q3：表达量水平居于前25%-50%的基因；Q4：表达量水平居于前25%的基因。%的基因；Q2：表达量水平居于倒数25%-50%的基因；Q3：表达量水平居于前25%-50%的基因；Q4：表达量水平居于前25%的基因。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="third_node_three"
                    >
                      碱基偏好性
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.snpDetection.parent,
                            router_obj_bsa.snpDetection.child_third
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        将比对到基因组上的Reads分布情况进行统计，定位区域分为CDS（
                        编码区）、Intron（内含子）、Intergenic（
                        基因间区）和UTR（5'和3'非翻译区）。
                      </p>
                      <p>
                        在基因组注释较为完全的物种中，通常比对到CDS（编码区）的reads含量最高比对到Intron（内含子）区域的reads来源于pre-mRNA的残留或由可变剪切过程中发生的内含子保留事件导致的，而比对到Intergenic（基因间区）的Reads则可能转录自新基因或新的非编码RNA{" "}
                      </p>
                      <div className="image-details">
                        {this.state.readDistribution_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.readDistribution_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.readDistribution_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标是基因的不同注释区域，纵坐标是比对到不同区域的reads数目。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="third_node_four"
                    >
                      突变频谱
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.snpDetection.parent,
                            router_obj_bsa.snpDetection.child_fourth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        将比对到基因组上的Reads分布情况进行统计，定位区域分为CDS（
                        编码区）、Intron（内含子）、Intergenic（
                        基因间区）和UTR（5'和3'非翻译区）。
                      </p>
                      <p>
                        在基因组注释较为完全的物种中，通常比对到CDS（编码区）的reads含量最高比对到Intron（内含子）区域的reads来源于pre-mRNA的残留或由可变剪切过程中发生的内含子保留事件导致的，而比对到Intergenic（基因间区）的Reads则可能转录自新基因或新的非编码RNA{" "}
                      </p>
                      <div className="image-details">
                        {this.state.readDistribution_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.readDistribution_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.readDistribution_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标是基因的不同注释区域，纵坐标是比对到不同区域的reads数目。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="third_node_five"
                    >
                      SNP注释及结果统计
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.snpDetection.parent,
                            router_obj_bsa.snpDetection.child_fifth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        将比对到基因组上的Reads分布情况进行统计，定位区域分为CDS（
                        编码区）、Intron（内含子）、Intergenic（
                        基因间区）和UTR（5'和3'非翻译区）。
                      </p>
                      <p>
                        在基因组注释较为完全的物种中，通常比对到CDS（编码区）的reads含量最高比对到Intron（内含子）区域的reads来源于pre-mRNA的残留或由可变剪切过程中发生的内含子保留事件导致的，而比对到Intergenic（基因间区）的Reads则可能转录自新基因或新的非编码RNA{" "}
                      </p>
                      <div className="image-details">
                        {this.state.readDistribution_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.readDistribution_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.readDistribution_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标是基因的不同注释区域，纵坐标是比对到不同区域的reads数目。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="details-contents" id="page-break">
                  <h2 className="details-contents-title">2.4 InDel检测</h2>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fourth_node_one"
                    >
                      InDel检测及统计
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.inDelDetection.parent,
                            router_obj_bsa.inDelDetection.child_first
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        我们使用 HTSeq 统计比对到每一个基因上Read
                        Count值，作为基因的原始表达量。Reads计数与基因的真实表达水平，以及基因的长度和测序深度成正相关。为了使不同基因、不同样本间的基因表达水平具有可比性，我们采用FPKM对表达量进行标准化（Nosrmalization），FPKM(Fragments
                        Per Kilo bases per Million
                        fragments)是每百万片段中来自某一基因每千碱基长度的片段数目，对于
                        Pair-End 测序，每个 Fragments 会有两个 Reads，FPKM
                        只计算两个 Reads 能比对到同一个转录本的 Fragments
                        数量。在有参转录组当中，我们一般认为FPKM
                        &gt;1的基因是表达的。这个阈值是主流杂志推荐的，也能够很好的反应基因的表达水平。
                      </p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <img src={introduce_first} alt="introduce_first" />
                      </div>
                      <p>
                        统计方法如下：首先读取基因结构注释信息（GTF文件），然后将比对结果与基因结构进行比较并统计结果。HTSeq
                        有三种统计方案，如下图，其区别在于当一个 Read
                        仅有一部分覆盖在基因区域上或有一部分覆盖在基因的内含子区域时，
                        Union 方案和 Intersection_nonempty 方案认定 Read
                        属于该基因，而 Intersection_strict 方案认定 Read
                        不属于任何基因；当一个 Read
                        全部覆盖在一个基因上，并且部分覆盖在另一个基因上时，Union
                        方案 认定 Read 同属于两个基因，Intersection_strict
                        方案和 Intersection_nonempty 方案则认定 Read
                        属于第一个基因。如无特殊要求，应按 Union
                        方案统计，该方案较为稳健（如果是链特异性建库，则还需要判别是否和注释中的
                        Feature 方向一致）。
                      </p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <img src={introduce_second} alt="introduce_second" />
                      </div>

                      {this.state.expression_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">表达量分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.expression_columns}
                              dataSource={this.state.expression_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other"></div>
                        </div>
                      )}

                      <div className="image-details">
                        {this.state.expression_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.expression_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.expression_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            number in each set
                            表示每个样本鉴定到的全部基因的数目；number of each
                            intersection表示多个样本鉴定到的基因的数目；横坐标所有点的连线表示所有样本鉴定到的共有基因的数目，其余的单点或者多个点连线，均表示相关样本中鉴定到的特有基因的数目。{" "}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fourth_node_two"
                    >
                      InDel长度分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.inDelDetection.parent,
                            router_obj_bsa.inDelDetection.child_second
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        根据表达量的计算结果表格，将表达量分为不同的区间，对各样本在不同表达量区间内的基因的数目进行统计。
                      </p>

                      {this.state.fpkmDistribution_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">表达量区间统计表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.fpkmDistribution_columns}
                              dataSource={this.state.fpkmDistribution_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other"></div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.fpkmDistribution_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.fpkmDistribution_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标表示表达量值范围，纵坐标表示该表达量区间基因的个数。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fourth_node_three"
                    >
                      InDel注释及结果统计
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.inDelDetection.parent,
                            router_obj_bsa.inDelDetection.child_third
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        根据表达量的统计结果，对基因组的注释文件中的不同基因类型的表达量进行统计。
                      </p>

                      {this.state.geneBiotypeStat_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            样本已知基因类型分布表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.geneBiotypeStat_columns}
                              dataSource={this.state.geneBiotypeStat_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            第一行为样品名称，第一列为不同的基因类型，类型来源于基因组的注释文件。
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="details-contents" id="page-break">
                  <h2 className="details-contents-title">2.5 SNPindex分析</h2>
                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fifth_node_one"
                    >
                      SNPindex计算
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.snpIndexAnalysis.parent,
                            router_obj_bsa.snpIndexAnalysis.child_first
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        我们采用DESeq
                        对基因表达进行差异分析，筛选差异表达基因条件为：表达差异倍数
                        |log2FoldChange|&gt;1，显著性P-value&lt;0.05。
                      </p>
                      {this.state.diffExp_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">差异表达分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.diffExp_columns}
                              dataSource={this.state.diffExp_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            id：基因编号
                            baseMean：表示进行差异比较的两组全部样品该基因read
                            count的均一化结果
                            baseMean(sample)：表示该组全部样品该基因read
                            count的均一化结果
                            foldChange(Case/Control)：表达差异倍数
                            log2FoldChange：表达差异倍数对2取对数的值
                            pval：显著性 p-value padj：校正后的显著性 p-value
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fifth_node_two"
                    >
                      SNPindex分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.snpIndexAnalysis.parent,
                            router_obj_bsa.snpIndexAnalysis.child_second
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        对差异表达分析结果中显著差异基因集进行统计，并对不同比较组之间的差异基因做柱状图，统计出每个比较组的上调差异基因和下调差异基因数量。
                      </p>

                      {this.state.diffStats_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">差异表达结果统计表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.diffStats_columns}
                              dataSource={this.state.diffStats_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Control：对照组样本 Treat：实验组样本
                            Up-regulated：Treat 相比于Control 上调表达基因的数目
                            Down-regulated：Treat 相比于Control
                            下调表达的基因数目 Total：Treat 相比于Control
                            差异表达基因的总数
                          </div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.diffStats_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.diffStats_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标表示进行差异分析的比较组，纵坐标表示差异基因的个数，颜色表示上调或下调。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fifth_node_three"
                    >
                      目标性状区域分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.snpIndexAnalysis.parent,
                            router_obj_bsa.snpIndexAnalysis.child_third
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        采用R语言ggplots2软件包绘制差异表达基因的火山图，火山图展示的是基因分布情况，基因的表达倍数差异和显著性结果，正常状况下，该图左右差异基因分布应大致对称，左侧为Case相比于Control下调基因，右侧为Case相比于Control上调基因。MA
                        图常用来展示标准化后的基因分布情况，一般标准化后，基因的表达量呈对称分布，即表达差异趋势不随基因表达量变化而发生偏向。
                      </p>

                      <div className="image-details">
                        {this.state.volcano_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.volcano_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.volcano_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            1. 火山图：横坐标为
                            log2FoldChange，纵坐标为显著性水平对10取负对数的值。图中两条竖虚线为表达差异倍数的阈值；横虚线为显著性水平阈值。颜色表示基因是上调、下调或非显著差异表达。
                            <br />
                            2.
                            MA图：横坐标为两样品基因表达量之积对2取对数的值，即log2(A*B)，A和B分别表示基因在两样本的表达量，纵坐标为表达量之商对2取对数的值，即
                            log2(A/B)。颜色表示基因是上调、下调或非显著差异表达。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fifth_node_four"
                    >
                      目标区域基因GO注释
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.snpIndexAnalysis.parent,
                            router_obj_bsa.snpIndexAnalysis.child_fourth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        聚类分析用于判断差异表达基因在不同实验条件下的表达模式；在样品间表达量相关性高的基因被归为一类，通常这些基因在某些生物学过程，或者某个代谢、信号通路中存在实际的联系。因此通过表达量聚类我们可以发现基因间未知的生物学联系。
                      </p>
                      <p>
                        我们使用R语言Pheatmap软件包对所有比较组的差异基因的并集和样品进行双向聚类分析，根据同一基因在不同样品中的表达水平和同一样品中不同基因的表达模式进行聚类，采用Euclidean方法计算距离，层次聚类最长距离法（Complete
                        Linkage）进行聚类。
                      </p>

                      {this.state.heatmap_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">聚类分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.heatmap_columns}
                              dataSource={this.state.heatmap_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other"></div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.heatmap_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.heatmap_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横向表示基因，每一列为一个样本，红色表示高表达基因，绿色表示低表达基因。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fifth_node_five"
                    >
                      目标区域基因KEGG注释
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.snpIndexAnalysis.parent,
                            router_obj_bsa.snpIndexAnalysis.child_fifth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        趋势分析，是基于双向聚类热图的分析结果，进一步根据基因表达模式的相似性将其划分成不同的cluster（默认分成9个）。我们认为每一cluster内的基因属于一类，更可能行使相似的功能。该图的蓝色趋势线能直观地展示不同类型基因在样品间的表达量变化情况，因此可以用于缩小分析范围，聚焦关键基因。
                      </p>

                      {this.state.trend_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">趋势分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.trend_columns}
                              dataSource={this.state.trend_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other"></div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.trend_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.trend_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            图中灰色线展示每个Cluster中基因的表达模式，蓝色的线表示Cluster中的所有基因在样品中表达量的平均值。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="details-contents" id="page-break">
                  <h2 className="details-contents-title">2.6 ED分析</h2>
                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="sixth_node_one"
                    >
                      ED计算
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.edAnalysis.parent,
                            router_obj_bsa.edAnalysis.child_first
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        基因本体论联合会建立的数据库（Gene Ontology，
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://geneontology.org/"
                        >
                          http://geneontology.org/
                        </a>
                        ）。GO的产生主要是为了解决同一基因在不同数据库定义的混乱性以及不同物种的同一基因在功能定义上的混乱性。它是一个国际标准化的基因功能分类体系，提供了一套动态更新的标准词汇表（Controlled
                        Vocabulary）来全面描述生物体中基因和基因产物的属性。GO涵盖三个方面，分别描述基因的分子功能（Molecular
                        Function）、细胞的组件作用（Cellular
                        Component）、参与的生物学过程（Biological
                        Process）。基因或蛋白质可以通过 ID
                        对应或者序列注释的方法找到与之对应的 GO 编号，而 GO
                        编号可用于对应到 GO Term，即功能类别或者细胞定位。 GO
                        的基本单元是 Term，每个 Term 有一个唯一的标示符（由
                        “GO:” 加上7个数字组成，例如 GO:0072669）；每类 Ontology
                        的 Term 通过它们之间的联系( is_a, part_of,
                        regulate)构成一个有向无环的拓扑结构。GOSlim是缩减版的 GO
                        术语，它提供了 GO 注释的概述性结果。
                      </p>
                      <p>
                        我们使用topGO进行GO富集分析，分析时利用GO term
                        注释的差异基因对每个term
                        的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;0.05），找出与整个基因组背景相比，差异基因显著富集的GO
                        term ，从而确定差异基因行使的主要生物学功能。
                      </p>

                      {this.state.goEnrichment_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">Go富集分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.goEnrichment_columns}
                              dataSource={this.state.goEnrichment_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            GO.ID: GO编号 Catergory：GO Term所处的分类
                            GO_Term：GO条目 Up/Down：富集到该GO条目的上/下调基因
                            Total：富集到改GO条目的总基因数
                            Pvalue：富集显著性P值 adjustPvalue：P值校正值
                          </div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.goEnrichment_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.goEnrichment_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            柱状图：横坐标为GO Term，纵坐标为GO
                            Term富集的-log10（p-value）
                            <br />
                            因子图：横坐标为rich factor（注释到GO
                            Term的差异基因个数/注释到该GO
                            Term的总基因数），纵坐标为GO
                            Term，图中点的大小表示相应term中注释到的差异（上调或者下调，与分析时选择的基因集有关）基因数目，颜色的深浅表示显著性水平高低
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="sixth_node_two"
                    >
                      ED分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.edAnalysis.parent,
                            router_obj_bsa.edAnalysis.child_second
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        京都基因与基因组百科全书（Kyoto Encyclopedia of Genes
                        and Genomes，
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://www.kegg.jp/"
                        >
                          http://www.kegg.jp/
                        </a>
                        是一个整合了基因组、化学和系统功能信息的数据库。把从已经完整测序的基因组中得到的基因目录与更高级别的细胞、物种和生态系统水平的系统功能关联起来是KEGG数据库的特色之一。KEGG
                        注释主要包括：（1）KO （KEGG
                        Ortholog）注释，即将分子网络的相关信息进行跨物种注释；（2）KEGG
                        Pathway
                        注释，即代谢通路注释，获得物种内分子间相互作用和反应的网络。
                      </p>
                      <p>
                        我们使用clusterprofiler进行KEGG富集分析，分析时利用KEGG
                        pathway
                        注释的差异基因对每个pathway的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;0.05），找出与整个基因组背景相比，差异基因显著富集的KEGG
                        pathway ，从而确定差异基因行使的主要生物学功能。
                      </p>
                      {this.state.keggEnrichment_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">KEGG富集分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.keggEnrichment_columns}
                              dataSource={this.state.keggEnrichment_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            PathwayID: KEGG Pathway编号 Pathway：Pathway描述
                            level1/level2：Pathway在level1或level2水平的分类
                            Up/Down：富集到该Pathway条目的上/下调基因
                            Total：富集到改Pathway条目的总基因数
                            Pvalue：富集显著性P值 adjustPvalue：P值校正值
                          </div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.keggEnrichment_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.keggEnrichment_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            柱状图：横坐标为Pathway，纵坐标为Pathway富集的-log10（p-value）
                            <br />
                            因子图：横坐标为rich
                            factor（注释到Pathway的差异基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的差异（上调或者下调，与分析时选择的基因集有关）基因数目，颜色的深浅表示显著性水平高低{" "}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="sixth_node_three"
                    >
                      目标性状区域分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.edAnalysis.parent,
                            router_obj_bsa.edAnalysis.child_third
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        京都基因与基因组百科全书（Kyoto Encyclopedia of Genes
                        and Genomes，
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://www.kegg.jp/"
                        >
                          http://www.kegg.jp/
                        </a>
                        是一个整合了基因组、化学和系统功能信息的数据库。把从已经完整测序的基因组中得到的基因目录与更高级别的细胞、物种和生态系统水平的系统功能关联起来是KEGG数据库的特色之一。KEGG
                        注释主要包括：（1）KO （KEGG
                        Ortholog）注释，即将分子网络的相关信息进行跨物种注释；（2）KEGG
                        Pathway
                        注释，即代谢通路注释，获得物种内分子间相互作用和反应的网络。
                      </p>
                      <p>
                        我们使用clusterprofiler进行KEGG富集分析，分析时利用KEGG
                        pathway
                        注释的差异基因对每个pathway的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;0.05），找出与整个基因组背景相比，差异基因显著富集的KEGG
                        pathway ，从而确定差异基因行使的主要生物学功能。
                      </p>
                      {this.state.keggEnrichment_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">KEGG富集分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.keggEnrichment_columns}
                              dataSource={this.state.keggEnrichment_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            PathwayID: KEGG Pathway编号 Pathway：Pathway描述
                            level1/level2：Pathway在level1或level2水平的分类
                            Up/Down：富集到该Pathway条目的上/下调基因
                            Total：富集到改Pathway条目的总基因数
                            Pvalue：富集显著性P值 adjustPvalue：P值校正值
                          </div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.keggEnrichment_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.keggEnrichment_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            柱状图：横坐标为Pathway，纵坐标为Pathway富集的-log10（p-value）
                            <br />
                            因子图：横坐标为rich
                            factor（注释到Pathway的差异基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的差异（上调或者下调，与分析时选择的基因集有关）基因数目，颜色的深浅表示显著性水平高低{" "}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="sixth_node_four"
                    >
                      目标区域基因GO注释
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.edAnalysis.parent,
                            router_obj_bsa.edAnalysis.child_fourth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        京都基因与基因组百科全书（Kyoto Encyclopedia of Genes
                        and Genomes，
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://www.kegg.jp/"
                        >
                          http://www.kegg.jp/
                        </a>
                        是一个整合了基因组、化学和系统功能信息的数据库。把从已经完整测序的基因组中得到的基因目录与更高级别的细胞、物种和生态系统水平的系统功能关联起来是KEGG数据库的特色之一。KEGG
                        注释主要包括：（1）KO （KEGG
                        Ortholog）注释，即将分子网络的相关信息进行跨物种注释；（2）KEGG
                        Pathway
                        注释，即代谢通路注释，获得物种内分子间相互作用和反应的网络。
                      </p>
                      <p>
                        我们使用clusterprofiler进行KEGG富集分析，分析时利用KEGG
                        pathway
                        注释的差异基因对每个pathway的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;0.05），找出与整个基因组背景相比，差异基因显著富集的KEGG
                        pathway ，从而确定差异基因行使的主要生物学功能。
                      </p>
                      {this.state.keggEnrichment_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">KEGG富集分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.keggEnrichment_columns}
                              dataSource={this.state.keggEnrichment_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            PathwayID: KEGG Pathway编号 Pathway：Pathway描述
                            level1/level2：Pathway在level1或level2水平的分类
                            Up/Down：富集到该Pathway条目的上/下调基因
                            Total：富集到改Pathway条目的总基因数
                            Pvalue：富集显著性P值 adjustPvalue：P值校正值
                          </div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.keggEnrichment_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.keggEnrichment_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            柱状图：横坐标为Pathway，纵坐标为Pathway富集的-log10（p-value）
                            <br />
                            因子图：横坐标为rich
                            factor（注释到Pathway的差异基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的差异（上调或者下调，与分析时选择的基因集有关）基因数目，颜色的深浅表示显著性水平高低{" "}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="sixth_node_five"
                    >
                      目标区域基因KEGG注释
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.edAnalysis.parent,
                            router_obj_bsa.edAnalysis.child_fifth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        京都基因与基因组百科全书（Kyoto Encyclopedia of Genes
                        and Genomes，
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://www.kegg.jp/"
                        >
                          http://www.kegg.jp/
                        </a>
                        是一个整合了基因组、化学和系统功能信息的数据库。把从已经完整测序的基因组中得到的基因目录与更高级别的细胞、物种和生态系统水平的系统功能关联起来是KEGG数据库的特色之一。KEGG
                        注释主要包括：（1）KO （KEGG
                        Ortholog）注释，即将分子网络的相关信息进行跨物种注释；（2）KEGG
                        Pathway
                        注释，即代谢通路注释，获得物种内分子间相互作用和反应的网络。
                      </p>
                      <p>
                        我们使用clusterprofiler进行KEGG富集分析，分析时利用KEGG
                        pathway
                        注释的差异基因对每个pathway的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;0.05），找出与整个基因组背景相比，差异基因显著富集的KEGG
                        pathway ，从而确定差异基因行使的主要生物学功能。
                      </p>
                      {this.state.keggEnrichment_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">KEGG富集分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.keggEnrichment_columns}
                              dataSource={this.state.keggEnrichment_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            PathwayID: KEGG Pathway编号 Pathway：Pathway描述
                            level1/level2：Pathway在level1或level2水平的分类
                            Up/Down：富集到该Pathway条目的上/下调基因
                            Total：富集到改Pathway条目的总基因数
                            Pvalue：富集显著性P值 adjustPvalue：P值校正值
                          </div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.keggEnrichment_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.keggEnrichment_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            柱状图：横坐标为Pathway，纵坐标为Pathway富集的-log10（p-value）
                            <br />
                            因子图：横坐标为rich
                            factor（注释到Pathway的差异基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的差异（上调或者下调，与分析时选择的基因集有关）基因数目，颜色的深浅表示显著性水平高低{" "}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="details-contents" id="page-break">
                  <h2 className="details-contents-title">2.7 GPS分析</h2>
                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="seventh_node_one"
                    >
                      GPS计算
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.gpsAnalysis.parent,
                            router_obj_bsa.gpsAnalysis.child_first
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        转录本是由基因通过转录形成的一种或多种可编码蛋白质的成熟的mRNA。对于二代转录组测序结果，基于参考基因组的有无情况，转录本的组装主要有两种方式：基于映射的组装和从头组装，在已有参考基因组的基础上，我们选择基于映射的组装方式，使用软件StringTie（http://ccb.jhu.edu/software/stringtie/）将mapped
                        reads进行组装拼接。
                      </p>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="seventh_node_two"
                    >
                      GPS分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.gpsAnalysis.parent,
                            router_obj_bsa.gpsAnalysis.child_second
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        我们将拼接得到的转录本序列与已知转录本进行比较，获得没有注释信息的转录本，将
                        Class Code 为"j", "i","u"的转录本作为新转录本，"x"
                        可能为已知转录本的反义转录本，因此也作为新转录本，对所有新转录本进行功能注释
                      </p>
                      <p>
                        Class Code 是 Stringtie
                        给予拼接后的转录本与已知基因和转录本的位置关系的描述，具体见下表：
                      </p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <Table
                          columns={commonTerms_columns3}
                          dataSource={commonTerms_data3}
                          pagination={false}
                          bordered
                        />
                      </div>

                      {this.state.newTranscript_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">新转录本分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.newTranscript_columns}
                              dataSource={this.state.newTranscript_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Transcript_id：新转录本
                            Position：染色体[正负链]起始位置
                            Reference_transcript_id：与新转录本在同一位点的已知转录本
                            Class_code：新转录本与已知转录本的关系
                          </div>
                        </div>
                      )}

                      <div className="image-details">
                        {this.state.newTranscript_table.length === 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.newTranscript_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.newTranscript_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            1. 饼图：图中每块区域为Class_code所占比例；
                            <br />
                            2.
                            柱状图：横坐标为各个数据库，纵坐标为注释到的新转录本个数。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="seventh_node_three"
                    >
                      目标性状区域分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.gpsAnalysis.parent,
                            router_obj_bsa.gpsAnalysis.child_third
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        获得的功能单元，可以依据代谢通路数据库和一定的计算方法，获得代谢通路的丰度值。KEGG数据库、MetaCyc数据以及COG数据都是常用的数据库。
                      </p>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="seventh_node_four"
                    >
                      目标区域基因GO注释
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.gpsAnalysis.parent,
                            router_obj_bsa.gpsAnalysis.child_fourth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        可变剪切（Alternative
                        Splicing，AS）指有些基因的一个mRNA前体通过不同的剪接方式（选择不同的剪接位点）产生不同的mRNA剪接异构体。它是一种在真核生物中非常普遍的基因表达方式，是调节基因表达和产生蛋白组多样性的重要原因。可变剪切研究可分为两个层面：1、对可变剪切异构体的预测（定性）；2、对可变剪切异构体相对表达量变化的研究（定量），后者往往是实际研究的关注点。
                      </p>
                      <p>
                        差异可变剪切，是指在鉴定到可变剪切事件的基础上，对可变剪切产生的转录本进行定量，随后根据比较分组方式进行差异分析，鉴定两组样品在某一剪切位点是否发生差异可变剪切。概况地说，差异可变剪切分析包含以下4个步骤：1、转录本组装；2、可变剪切事件识别；3、可变剪切转录本定量；4、差异分析。
                      </p>
                      <p>
                        我们用rMATS（
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://rnaseq-mats.sourceforge.net/index.html"
                        >
                          http://rnaseq-mats.sourceforge.net/index.html
                        </a>
                        ）软件进行差异可变剪切分析。该软件可识别的可变剪切事件有5种：分别是
                        skipped exon (SE) 跳过外显子，alternative 5′ splice site
                        (A5SS)
                        外显子3′剪切位点可变（即其后的内含子的5′剪切位点可变），alternative
                        3′ splice site (A3SS)
                        外显子5′可变剪切（即其前的内含子的3′剪切位点可变），mutually
                        exclusive exons (MXE) 互斥外显子和retained intron (RI)
                        保留内含子。图示如下：
                      </p>

                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <img src={introduce_third} alt="introduce_third" />
                      </div>
                      <p>
                        rMATS 的定量方式有两种，一种是 Junction
                        counts，只用到了跨越剪接位点的 Reads；另外一种是 Reads
                        On Target And Junction
                        Counts，考虑到了比对到剪接片段的所有
                        Reads。一般情况下，比较两组样品的差异可变剪接只需
                        Junction counts的结果。这里我们给 Junction counts
                        的结果。rMATS的统计原理为：ф= (I/LI) / (I/LI + S/LS) 。
                      </p>
                      <p>
                        ф（exoninclusion
                        level）用来定量可变剪切，即包含可变剪切事件区域的转录本在包含和跳过可变剪切事件区域的转录本中的百分比。△ф
                        （△ф = | ф1- ф2 |）和 FDR
                        值用来确认两组样品间是否存在差异可变剪切，ф1 和 ф2
                        分别为两组样品的 exon inclusion level，当满足 △ф &gt;5%
                        且 FDR &lt;=1%
                        时，认为两组样品在该剪切位点发生了差异可变剪切。
                      </p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <img src={introduce_fourth} alt="introduce_fourth" />
                      </div>

                      {this.state.diffAS_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">差异可变剪切分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.diffAS_columns}
                              dataSource={this.state.diffAS_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            EventID：差异可变剪切事件编号
                            GeneID/GeneName：发生差异可变剪切事件的基因ID/基因名称
                            Chr：染色体编号 Strand：正负链信息
                            Novel：该事件是在结构注释文件中已存在的事件还是由测序数据预测到的事件
                            LongES/LongEE：该事件中较长的外显子起始位点/终止位点
                            ShortES/ShortEE：该事件中较短的外显子起始位点/终止位点
                            FlankingES/FlankingEE：可变剪切位点下游的外显子的起始位点/终止位点
                            IJC1/IJC2：分组 1/2 中属于包含可变剪切区域的转录本的
                            reads 数目 SJC1/SJC2：分组 1/2
                            中属于跳过可变剪切区域的转录本的 reads 数目
                            IncFormLen/SkipFormLen：表示包含/跳过可变剪切区域的转录本的有效长度，即该转录本特有的
                            reads 的无重复的碱基数目 PValue：P 值 FDR：FDR 值
                            IncLevel1/IncLevel2：分组 1/2
                            通过计算得到的可变剪切事件表达水平
                            IncLevelDiff：两组的可变剪切事件表达水平的差异
                          </div>
                        </div>
                      )}
                      <div className="image-details">
                        {this.state.diffAS_table.length === 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.diffAS_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.diffAS_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            KnownEventDiff是已知转录本发生可变剪切
                            KnownEventNoDiff是已知转录本未发生可变剪切
                            NovelEventDiff是新转录本发生可变剪切
                            NovelEventNoDiff是新转录本未发生可变剪切
                            横坐标展示rMATS识别的5种可变剪切形式，纵坐标为转录本数量
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="seventh_node_five"
                    >
                      目标区域基因KEGG注释
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.gpsAnalysis.parent,
                            router_obj_bsa.gpsAnalysis.child_fifth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        可变剪切（Alternative
                        Splicing，AS）指有些基因的一个mRNA前体通过不同的剪接方式（选择不同的剪接位点）产生不同的mRNA剪接异构体。它是一种在真核生物中非常普遍的基因表达方式，是调节基因表达和产生蛋白组多样性的重要原因。可变剪切研究可分为两个层面：1、对可变剪切异构体的预测（定性）；2、对可变剪切异构体相对表达量变化的研究（定量），后者往往是实际研究的关注点。
                      </p>
                      <p>
                        差异可变剪切，是指在鉴定到可变剪切事件的基础上，对可变剪切产生的转录本进行定量，随后根据比较分组方式进行差异分析，鉴定两组样品在某一剪切位点是否发生差异可变剪切。概况地说，差异可变剪切分析包含以下4个步骤：1、转录本组装；2、可变剪切事件识别；3、可变剪切转录本定量；4、差异分析。
                      </p>
                      <p>
                        我们用rMATS（
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://rnaseq-mats.sourceforge.net/index.html"
                        >
                          http://rnaseq-mats.sourceforge.net/index.html
                        </a>
                        ）软件进行差异可变剪切分析。该软件可识别的可变剪切事件有5种：分别是
                        skipped exon (SE) 跳过外显子，alternative 5′ splice site
                        (A5SS)
                        外显子3′剪切位点可变（即其后的内含子的5′剪切位点可变），alternative
                        3′ splice site (A3SS)
                        外显子5′可变剪切（即其前的内含子的3′剪切位点可变），mutually
                        exclusive exons (MXE) 互斥外显子和retained intron (RI)
                        保留内含子。图示如下：
                      </p>

                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <img src={introduce_third} alt="introduce_third" />
                      </div>
                      <p>
                        rMATS 的定量方式有两种，一种是 Junction
                        counts，只用到了跨越剪接位点的 Reads；另外一种是 Reads
                        On Target And Junction
                        Counts，考虑到了比对到剪接片段的所有
                        Reads。一般情况下，比较两组样品的差异可变剪接只需
                        Junction counts的结果。这里我们给 Junction counts
                        的结果。rMATS的统计原理为：ф= (I/LI) / (I/LI + S/LS) 。
                      </p>
                      <p>
                        ф（exoninclusion
                        level）用来定量可变剪切，即包含可变剪切事件区域的转录本在包含和跳过可变剪切事件区域的转录本中的百分比。△ф
                        （△ф = | ф1- ф2 |）和 FDR
                        值用来确认两组样品间是否存在差异可变剪切，ф1 和 ф2
                        分别为两组样品的 exon inclusion level，当满足 △ф &gt;5%
                        且 FDR &lt;=1%
                        时，认为两组样品在该剪切位点发生了差异可变剪切。
                      </p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <img src={introduce_fourth} alt="introduce_fourth" />
                      </div>

                      {this.state.diffAS_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">差异可变剪切分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.diffAS_columns}
                              dataSource={this.state.diffAS_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            EventID：差异可变剪切事件编号
                            GeneID/GeneName：发生差异可变剪切事件的基因ID/基因名称
                            Chr：染色体编号 Strand：正负链信息
                            Novel：该事件是在结构注释文件中已存在的事件还是由测序数据预测到的事件
                            LongES/LongEE：该事件中较长的外显子起始位点/终止位点
                            ShortES/ShortEE：该事件中较短的外显子起始位点/终止位点
                            FlankingES/FlankingEE：可变剪切位点下游的外显子的起始位点/终止位点
                            IJC1/IJC2：分组 1/2 中属于包含可变剪切区域的转录本的
                            reads 数目 SJC1/SJC2：分组 1/2
                            中属于跳过可变剪切区域的转录本的 reads 数目
                            IncFormLen/SkipFormLen：表示包含/跳过可变剪切区域的转录本的有效长度，即该转录本特有的
                            reads 的无重复的碱基数目 PValue：P 值 FDR：FDR 值
                            IncLevel1/IncLevel2：分组 1/2
                            通过计算得到的可变剪切事件表达水平
                            IncLevelDiff：两组的可变剪切事件表达水平的差异
                          </div>
                        </div>
                      )}
                      <div className="image-details">
                        {this.state.diffAS_table.length === 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.diffAS_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.diffAS_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            KnownEventDiff是已知转录本发生可变剪切
                            KnownEventNoDiff是已知转录本未发生可变剪切
                            NovelEventDiff是新转录本发生可变剪切
                            NovelEventNoDiff是新转录本未发生可变剪切
                            横坐标展示rMATS识别的5种可变剪切形式，纵坐标为转录本数量
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="details-contents" id="page-break">
                  <h2 className="details-contents-title">2.8 MutMap分析</h2>
                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="eighth_node_one"
                    >
                      MutMap计算
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.mutMapAnalysis.parent,
                            router_obj_bsa.mutMapAnalysis.child_first
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        SNP（SingleNucleotide
                        Polymorphisms）是指在基因组上由单个核苷酸变异形成的遗传标记，其数量很多，多态性丰富。SNP在CG
                        序列上出现的最为频繁，而且多是C 转换为T，原因是CG 中的C
                        常为甲基化的，自发地脱氨后即为胸腺嘧啶。SNP出现的原因有很多，有的是遗传背景的单核苷酸多态性，有的是建库技术上造成的突变，有的则可能是测序中读取错误。转录组中的SNP为cSNP，
                        指在编码区出现的SNP。
                      </p>
                      <p>
                        SNP可对基因的翻译造成影响，对每个样本中各种类型的密码子突变的分布进行了统计，包括：frameshift
                        substitution：移码替换；nonframeshift
                        substitution：非移码替换；nonsynonymous
                        SNV：非同义单核苷酸突变；stopgain：终止密码子增加；stoploss：终止密码子减少；synonymous
                        SNV：同义单核苷酸突变；unknown：未知类型。
                      </p>
                      <p>Varscan 程序获取SNP位点，过滤标准为：</p>
                      <p>1）SNP位点碱基Q &gt;20；</p>
                      <p>2）覆盖该位点的Reads 数目&gt;8；</p>
                      <p>3）支持突变位点的Reads 数目&gt;2；</p>
                      <p>4）SNP位点的p-value &lt;0.01。</p>
                      {this.state.SNP_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">SNP统计表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.SNP_columns}
                              dataSource={this.state.SNP_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            CHROM：SNP位点所在染色体
                            POS：SNP位点在染色体上的位置
                            REF/ALT：参考序列在该位点的基因型/突变基因型
                            样品名下的列：支持各基因型的 Reads 数目
                          </div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.SNP_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.SNP_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            Homo（homozygous - variant）
                            表示纯合子变异体，即这一位点的等位基因都突变了，并且突变相同，Hete（heterozygous
                            -
                            variant）表示杂合子变异体，即这一位点的等位基因至少有一个突变了，且突变后等位基因不同。
                            <br />
                            frameshift substitution：移码替换；nonframeshift
                            substitution：非移码替换；nonsynonymous
                            SNV：非同义单核苷酸突变；stopgain：终止密码子增加；stoploss：终止密码子减少；synonymous
                            SNV：同义单核苷酸突变；unknown：未知类型。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="eighth_node_two"
                    >
                      MutMap分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.mutMapAnalysis.parent,
                            router_obj_bsa.mutMapAnalysis.child_second
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        InDel（Insertion-Deletion）指相对于参考基因组，样本中发生的小片段的插入或者缺失，该插入缺失可能含有一个或多个碱基。InDel
                        可作为一种基因标记用于研究系统进化或物种鉴定。InDel可能造成移码突变，导致
                        mRNA 翻译时遇上一个错误的终止密码子。一般 InDel
                        不是3的倍数的情况在编码区不常发生，在非编码区相对频繁地发生。除了在高度重复区域附近，InDel
                        发生的频率一般会低于 SNP。
                      </p>
                      <p>Varscan 程序获取 InDel位点，过滤标准为：</p>
                      <p>1）InDel位点碱基Q&gt;20；</p>
                      <p>2）覆盖该位点的Reads 数目&gt;8；</p>
                      <p>3）支持突变位点的Reads 数目&gt;2；</p>
                      <p>4）InDel位点的p-value &lt; 0.01。</p>

                      {this.state.InDel_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">InDel统计表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.InDel_columns}
                              dataSource={this.state.InDel_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            CHROM：SNP位点所在染色体
                            POS：SNP位点在染色体上的位置
                            REF/ALT：参考序列在该位点的基因型/突变基因型
                            样品名下的列：支持各基因型的 Reads 数目
                          </div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.InDel_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.InDel_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            Homo（homozygous-variant）
                            表示纯合子变异体，即这一位点的等位基因都突变了，并且突变相同，Hete（heterozygous-variant）表示杂合子变异体，即这一位点的等位基因至少有一个突变了，且突变后等位基因不同。{" "}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="eighth_node_three"
                    >
                      目标性状区域分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.mutMapAnalysis.parent,
                            router_obj_bsa.mutMapAnalysis.child_third
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        ANNOVAR是一个软件，可以利用最新的数据来分析遗传变异，给出一个列表，包含：染色体、起始位置、终止为止、参考序列上的核苷酸信息和检测到的核苷酸信息。根据ANNOVAR分析结果对SNP/InDel
                        在几种功能元件上的分布进行统计。
                      </p>

                      {this.state.annovar_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">Annovar注释表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.annovar_columns}
                              dataSource={this.state.annovar_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other"></div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.annovar_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.annovar_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标为 SNP/InDel
                            注释的区域，纵坐标为注释到不同区域的 SNP/InDel 数目
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="eighth_node_four"
                    >
                      目标区域基因GO注释
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.mutMapAnalysis.parent,
                            router_obj_bsa.mutMapAnalysis.child_fourth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        cSNP 是指在编码区出现的SNP，这些SNP
                        直接影响到氨基酸密码子。cSNP包括转换和颠换两种。SNP转换：嘧啶变成嘧啶或嘌呤变成嘌呤，即A、G互换，T、C互换。SNP颠换：嘧啶突变成嘌呤或者相反，即A、T互换，A、C互换，G、T互换，G、C互换。对各类转换/颠换的数目分别进行统计；
                      </p>
                      {this.state.variantionStat_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">突变类型统计表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.variantionStat_columns}
                              dataSource={this.state.variantionStat_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other"></div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.variantionStat_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.variantionStat_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标为突变类型，纵坐标为突变类型数目。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="eighth_node_five"
                    >
                      目标区域基因KEGG注释
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.mutMapAnalysis.parent,
                            router_obj_bsa.mutMapAnalysis.child_fifth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        cSNP 是指在编码区出现的SNP，这些SNP
                        直接影响到氨基酸密码子。cSNP包括转换和颠换两种。SNP转换：嘧啶变成嘧啶或嘌呤变成嘌呤，即A、G互换，T、C互换。SNP颠换：嘧啶突变成嘌呤或者相反，即A、T互换，A、C互换，G、T互换，G、C互换。对各类转换/颠换的数目分别进行统计；
                      </p>
                      {this.state.variantionStat_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">突变类型统计表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.variantionStat_columns}
                              dataSource={this.state.variantionStat_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other"></div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.variantionStat_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.variantionStat_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标为突变类型，纵坐标为突变类型数目。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="details-contents" id="page-break">
                  <h2 className="details-contents-title">2.9 候选区域分析</h2>
                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="ninth_node_one"
                    >
                      自定义候选区域
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.candidateRegionAnalysis.parent,
                            router_obj_bsa.candidateRegionAnalysis.child_first
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        真核生物转录起始过程十分复杂，往往需要多种蛋白因子的协助，转录因子（Transcription
                        Factor，TF）是一类能与基因5‘端上游特定序列专一性结合，并与RNA聚合酶Ⅱ形成转录起始复合体，共同参与转录起始的过程的蛋白质分子。转录因子的预测是分别将植物和动物与PlantTFDB（Plant
                        Transcription FactorDatabase）和AnimalTFDB（Animal
                        TranscriptionFactor
                        DataBase）数据库比较，从而预测得到转录因子以及转录因子所属的家族信息。
                      </p>

                      {this.state.tfDistribution_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">转录因子家族分布表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.tfDistribution_columns}
                              dataSource={this.state.tfDistribution_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            GeneID：基因ID Symbol：基因名称
                            Family：基因所属的转录因子家族 Description：基因描述
                          </div>
                        </div>
                      )}

                      <div className="image-details">
                        {this.state.tfDistribution_table.length === 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.tfDistribution_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.tfDistribution_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标为不同转录因子家族，纵坐标为落到该转录因子家族的基因数目。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="ninth_node_two"
                    >
                      自定义候选区域GO注释
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.candidateRegionAnalysis.parent,
                            router_obj_bsa.candidateRegionAnalysis.child_second
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        对预测为转录因子的差异表达基因进行统计，根据转录因子所属家族信息，对比较组中各转录因子家族包含的差异表达转录因子数目进行柱状图展示。
                      </p>
                      {this.state.diffExpTf_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            差异表达转录因子分布表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.diffExpTf_columns}
                              dataSource={this.state.diffExpTf_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            GeneID：基因ID Symbol：基因名称
                            Family：基因所属的转录因子家族 Description：基因描述
                            Regulation：上下调信息
                          </div>
                        </div>
                      )}
                      <div className="image-details">
                        {this.state.diffExpTf_table.length === 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.diffExpTf_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.diffExpTf_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标为不同转录因子家族，纵坐标为落到该转录因子家族的差异基因数目。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="ninth_node_three"
                    >
                      自定义候选区域KEGG注释
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.candidateRegionAnalysis.parent,
                            router_obj_bsa.candidateRegionAnalysis.child_third
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        对预测为转录因子的差异表达基因进行统计，根据转录因子所属家族信息，对比较组中各转录因子家族包含的差异表达转录因子数目进行柱状图展示。
                      </p>
                      {this.state.diffExpTf_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            差异表达转录因子分布表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.diffExpTf_columns}
                              dataSource={this.state.diffExpTf_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            GeneID：基因ID Symbol：基因名称
                            Family：基因所属的转录因子家族 Description：基因描述
                            Regulation：上下调信息
                          </div>
                        </div>
                      )}
                      <div className="image-details">
                        {this.state.diffExpTf_table.length === 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.diffExpTf_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.diffExpTf_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标为不同转录因子家族，纵坐标为落到该转录因子家族的差异基因数目。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="ninth_node_four"
                    >
                      自定义候选区域引物设计
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.candidateRegionAnalysis.parent,
                            router_obj_bsa.candidateRegionAnalysis.child_fourth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        对预测为转录因子的差异表达基因进行统计，根据转录因子所属家族信息，对比较组中各转录因子家族包含的差异表达转录因子数目进行柱状图展示。
                      </p>
                      {this.state.diffExpTf_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            差异表达转录因子分布表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.diffExpTf_columns}
                              dataSource={this.state.diffExpTf_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            GeneID：基因ID Symbol：基因名称
                            Family：基因所属的转录因子家族 Description：基因描述
                            Regulation：上下调信息
                          </div>
                        </div>
                      )}
                      <div className="image-details">
                        {this.state.diffExpTf_table.length === 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.diffExpTf_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.diffExpTf_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标为不同转录因子家族，纵坐标为落到该转录因子家族的差异基因数目。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="ninth_node_five"
                    >
                      自定义候选区域序列提取
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_bsa.candidateRegionAnalysis.parent,
                            router_obj_bsa.candidateRegionAnalysis.child_fifth
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span>
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        对预测为转录因子的差异表达基因进行统计，根据转录因子所属家族信息，对比较组中各转录因子家族包含的差异表达转录因子数目进行柱状图展示。
                      </p>
                      {this.state.diffExpTf_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            差异表达转录因子分布表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.diffExpTf_columns}
                              dataSource={this.state.diffExpTf_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            GeneID：基因ID Symbol：基因名称
                            Family：基因所属的转录因子家族 Description：基因描述
                            Regulation：上下调信息
                          </div>
                        </div>
                      )}
                      <div className="image-details">
                        {this.state.diffExpTf_table.length === 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.diffExpTf_img.map(item => {
                          return (
                            <div className="image-contents" key={item}>
                              <div
                                className="delete-image"
                                onClick={() => {
                                  this.deleteClick(item);
                                }}
                              >
                                <IconFont
                                  icon="icon-delete"
                                  style={icon_style}
                                />
                                删除
                              </div>
                              <img src={item} />
                            </div>
                          );
                        })}
                        {this.state.diffExpTf_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标为不同转录因子家族，纵坐标为落到该转录因子家族的差异基因数目。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* <div className="details-contents" id="page-break">
                  <h2 className="details-contents-title">2.10 附录</h2>
                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="tenth_node_one"
                    >
                      数据库介绍
                    </h3>
                    <div className="details-contents-body-contents">
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>GO</p>
                      <p>
                        基因本体论联合会建立的数据库（Gene Ontology，
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://geneontology.org/"
                        >
                          http://geneontology.org/
                        </a>
                        ）。GO的产生主要是为了解决同一基因在不同数据库定义的混乱性以及不同物种的同一基因在功能定义上的混乱性。它是一个国际标准化的基因功能分类体系，提供了一套动态更新的标准词汇表（Controlled
                        Vocabulary）来全面描述生物体中基因和基因产物的属性。GO
                        涵盖三个方面，分别描述基因的分子功能（Molecular
                        Function）、细胞的组件作用（Cellular
                        Component）、参与的生物学过程（Biological
                        Process）。基因或蛋白质可以通过 ID
                        对应或者序列注释的方法找到与之对应的 GO 编号，而 GO
                        编号可用于对应到 GO Term，即功能类别或者细胞定位。
                      </p>
                      <p>
                        GO 的基本单元是 Term，每个 Term 有一个唯一的标示符（由
                        “GO:” 加上7个数字组成，例如 GO:0072669）；每类 Ontology
                        的 Term 通过它们之间的联系( is_a, part_of,
                        regulate)构成一个有向无环的拓扑结构。GOSlim 是缩减版的
                        GO 术语，它提供了 GO 注释的概述性结果。
                      </p>
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        KEGG
                      </p>
                      <p>
                        京都基因与基因组百科全书（Kyoto Encyclopedia of Genes
                        and Genomes，
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://www.kegg.jp/"
                        >
                          http://www.kegg.jp/
                        </a>
                        ）是一个整合了基因组、化学和系统功能信息的数据库。把从已经完整测序的基因组中得到的基因目录与更高级别的细胞、物种和生态系统水平的系统功能关联起来是KEGG数据库的特色之一。KEGG
                        注释主要包括：（1）KO （KEGG
                        Ortholog）注释，即将分子网络的相关信息进行跨物种注释；
                        （2）KEGG Pathway
                        注释，即代谢通路注释，获得物种内分子间相互作用和反应的网络。
                      </p>
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        UniProt
                      </p>
                      <p>
                        UniProt 知识库（UniProt Knowledgebase，
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://www.uniprot.org/help/uniprotkb"
                        >
                          http://www.uniprot.org/help/uniprotkb
                        </a>
                        ）的子数据库，是经过有经验的分子生物学家和蛋白质化学家仔细核实的高质量的、手工注释的、非冗余的蛋白数据集。SwissProt数据库的每个条目都有详细的注释，包括结构域、功能位点、跨膜区域、二硫键位置、翻译后修饰、突变体等。该数据库中还包括了与核酸序列数据库EMBL/GenBank/DDBJ、蛋白质结构数据库PDB以及Prosite、PRINTTS等十多个二次数据库的交叉引用代码。
                      </p>
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>EC</p>
                      <p>
                        国际生物化学会酶学委员会（Enzyme Commission，
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://enzyme.expasy.org/"
                        >
                          http://enzyme.expasy.org/
                        </a>
                        ），根据酶所催化的反应类型和机理，把酶分成6大类：氧化还原酶、转移酶、水解酶、裂合酶、异构酶及合成酶。
                      </p>
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        eggNOG
                      </p>
                      <p>
                        真核生物直系同源蛋白质聚类（Evolutionary Genealogy of
                        Genes: Non-supervised Orthologous Groups，
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://eggnog.embl.de/version_3.0/"
                        >
                          http://eggnog.embl.de/version_3.0/
                        </a>
                        ），具体信息请参考(
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://www.ncbi.nlm.nih.gov/COG/"
                        >
                          http://www.ncbi.nlm.nih.gov/COG/
                        </a>
                         )。我们将列出所有基因的 eggNOG ID ，然后把这些 eggNOG
                        ID 归入适当的 eggNOG
                        分类单元(Category)，由此对基因组的所有基因功能做分类统计，从宏观上认识该物种的基因功能分布特征。
                      </p>
                      <p>
                        构成每个 eggNOG
                        的蛋白都是被假定为来自于一个祖先蛋白，并且因此或者是直系同源（Orthologs）
                        或者是旁系同源（Paralogs）。Orthologs
                        是指来自于不同物种的由垂直家系（物种形成）进化而来的蛋白，并且典型的保留与原始蛋白有相同的功能。Paralogs
                        是那些在一定物种中的来源于基因复制的蛋白，可能会进化出新的与原来有关的功能。
                      </p>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="tenth_node_two"
                    >
                      所用软件介绍
                    </h3>
                    <div className="details-contents-body-contents">
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <Table
                          columns={software_columns}
                          dataSource={software_data}
                          pagination={false}
                          bordered
                        />
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="tenth_node_three"
                    >
                      名词解释
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        <span style={{ fontWeight: "800" }}>模糊碱基/ N：</span>
                        测序中不能确定的碱基，以N表示。一条序列中 N
                        越多说明该序列质量越低，一般该种序列需要剔除掉。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800" }}>
                          接头/ Adapter：
                        </span>
                        接头是测序时在序列两端分别加上的一段人工序列，接头上含有与测序引物互补结合的序列，通过和测序引物结合来对目的片段进行测序。当加上接头后的序列片段比实际测序读长短时，
                        3’端会测到接头序列，接头序列在分析之前需要去除掉。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800" }}>Read count：</span>
                        比对到一个基因上的 Reads 数目。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800" }}>
                          转录本 / Transcript：
                        </span>
                        是由一条基因通过转录形成的一种或多种可供编码蛋白质的成熟的mRNA。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800" }}>
                          Read / Reads：
                        </span>
                        测序中每一条序列称为一个 Read
                      </p>
                      <p>
                        <span style={{ fontWeight: "800" }}>
                          Raw Data / Raw Reads：
                        </span>
                        去除接头和低质量 Reads 后的数据，后续分析均基于Clean
                        Data。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800" }}>
                          Clean Data / Clean Reads：
                        </span>
                        比对到一个基因上的 Reads 数目。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800" }}>K-mer：</span>
                        K-mer 指一条 Read
                        被连续切割，逐个碱基划动得到的一序列长度为 K
                        的核苷酸序列。K-mer
                        频次统计信息用以揭示生物序列中各种子序列的分布规律，是衡量序列相似性的重要工具。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800" }}>
                          ф（exon inclusion level）：
                        </span>
                        表示包含可变剪切事件区域的转录本在包含和跳过可变剪切事件区域的转录本中的百分比
                      </p>
                      <p>
                        <span style={{ fontWeight: "800" }}>嵌合体: </span>
                        因接头浓度、PCR 引物浓度或生物学原因，导致原始序列两个
                        RoI 之间的接头或引物缺失所形成的嵌合序列。
                      </p>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="tenth_node_four"
                    >
                      常用术语
                    </h3>
                    <div className="details-contents-body-contents">
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        FASTQ 格式
                      </p>
                      <p>
                        FASTQ 格式（
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://en.wikipedia.org/wiki/FASTQ_format"
                        >
                          http://en.wikipedia.org/wiki/FASTQ_format
                        </a>
                        ）是一种文本格式，常用于存储生物学序列及其对应的质量分值。FASTQ
                        格式文件可以采用文本编辑软件（如写字板、UltraEdit
                        、EditPlus等工具）打开，由于文件较大，对电脑的内存要求较高。FASTQ
                        格式中，每个 Read 由四行信息表示。
                      </p>
                      <p>
                        第一行为序列名称，以 @
                        开头，其后是序列描述；第二行为碱基序列；第三行为 “+”
                        号，不代表任何意义；第四行碱基质量，与第二行的碱基序列一一对应。示例如下：
                      </p>
                      <p>
                        @M00200:111:000000000-A6VNV:1:1101:15594:1337 1:N:06
                      </p>
                      <p>
                        ACGCGGGTATCTAATCCTGTTTGCTCCCCACGCTTTCGCGCCTCAGTGTCAGTTAC
                      </p>
                      <p>+</p>
                      <p>
                        ABABADBBDFFFGGGFGGGFGGHGBGHGGHGGGGGGHGGGGGGGHHGGFBGEGGEG
                      </p>

                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        质量值
                      </p>
                      <p>
                        我们使用 Sanger
                        质量值来评估下机数据的测序质量。质量值，简称 Q
                        值，是碱基读取错误率 p 的取整映射结果，等于 Phred
                        quality score，计算公式为：
                      </p>
                      <p>Qphred = -10 log10 p</p>
                      <p>Phred quality score计算公式</p>
                      <p>测序错误率与 Q 值的简明对应方式如表2所示。</p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <Table
                          columns={commonTerm_columns}
                          dataSource={commonTerm_data}
                          pagination={false}
                          bordered
                        />
                      </div>
                      <p>
                        不同的测序平台，采用不同的方案对FASTQ文件中的碱基进行质量编码，
                        Q 值与碱基质量的对应关系为：Q
                        值加上一个偏移数值，得到的结果按照 ASCII
                        码值对照表（见表3）转换成对应的字符，参考信息如下所示：
                      </p>
                      <div
                        style={{
                          textAlign: "center",
                          padding: "20px"
                        }}
                      >
                        <img
                          src={appendixPage_one}
                          alt="introduce_fourth"
                          style={{ width: "80%" }}
                        />
                      </div>
                      <p>
                        我们的FASTQ文件采用 Illumina 1.8+ 版本编码，将所有字符的
                        ASCII 值减去偏移值 33，即可得到碱基的 Q 值。例如，字符 I
                        的ASCII值为73，减去33 后得到
                        40，那么该字符对应位置的碱基质量为40，测序错误率则为0.01%。
                      </p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <img src={appendixPage_five} alt="introduce_fourth" />
                      </div>
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        四分位数
                      </p>
                      <p>
                        四分位数是指把所有数值由小到大排列并分成四等份，处于第一和第三个分割点位置的数值就是四分位数。
                      </p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <img
                          src={appendixPage_two}
                          alt="introduce_fourth"
                          style={{ width: "50%" }}
                        />
                      </div>

                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        Sam / Bam 格式
                      </p>
                      <p>
                        Sam（sequence alignment/map format）是一种由 Sanger
                        制定的序列比对格式标准，以 Tab
                        为分割符的文本格式，可用文本编辑软件打开（如写字板、UltraEdit
                        、EditPlus等工具），主要应用于测序序列比对到基因组上的结果表示，当然也可以表示任意的多重比对结果。当把
                        fastq 文件比对到基因组上之后，我们通常会得到一个 Sam
                        或者 Bam 为扩展名的文件。而 Bam 就是 Sam 的二进制文件(B
                        取自 binary)，占用空间更小，不可打开，只能用 samtools
                        等软件转换为 Sam 格式后打开。
                      </p>
                      <p>
                        Sam 分为两部分，注释信息（header
                        section）和比对结果（alignment
                        section）。注释信息可有可无，每一行都是以@开头，用不同的
                        tag 表示不同的信息，tag 包括
                        @HD（符合标准的版本、对比序列的排列顺序说明）、@SQ（参考序列说明）、@RG（比对上的序列说明）、@PG（使用的程序说明）、@CO（任意的说明信息）。比对结果部分的每一行表示一个片段（segment）的比对信息，包括11个必须的字段（mandatory
                        fields）和一个可选的字段，字段之间用 Tab
                        分割。示例及介绍如下：
                      </p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <img
                          src={appendixPage_three}
                          alt="introduce_fourth"
                          style={{ width: "50%" }}
                        />
                      </div>
                      <p>1. QNAME，比对片段的编号</p>
                      <p>
                        Sam 分为两部分，注释信息（header
                        section）和比对结果（alignment
                        section）。注释信息可有可无，每一行都是以@开头，用不同的
                        tag 表示不同的信息，tag 包括
                        @HD（符合标准的版本、对比序列的排列顺序说明）、@SQ（参考序列说明）、@RG（比对上的序列说明）、@PG（使用的程序说明）、@CO（任意的说明信息）。比对结果部分的每一行表示一个片段（segment）的比对信息，包括11个必须的字段（mandatory
                        fields）和一个可选的字段，字段之间用 Tab
                        分割。示例及介绍如下：
                      </p>
                      <p>
                        2. FLAG，位标识，1 表示该 read 是 pair 中的一条（read
                        表示本条 read，mate 表示 pair 中的另一条 read ），2 表示
                        pair 一正一负地比对上参考序列，4 表示这条 read
                        没有比对上，8 表示 mate 没有比对上，16 表示这条 read
                        比对上负链，32 表示 mate 比对上负链，64 表示这条 read 是
                        read1，128 表示这条 read 是 read2 等，FLAG
                        的值是符合情况的数字相加总和，即83=（64+16+2+1）表示该
                        read 为 read1，比对到负链上，其 mate 比对到正链上
                      </p>
                      <p>3. RNAME，参考序列的编号</p>
                      <p>
                        4.
                        POS，比对上的位置，注意是从1开始计数，如果没有比对上，此处为0
                      </p>
                      <p>
                        5. MAPQ，比对的质量，越高则位点越独特，计算方法：Q = -10
                        log 10p，p 是该序列不来自这个位点的估计值
                      </p>
                      <p>
                        6. CIGAR（Compact Idiosyncratic Gapped Alignment
                        Report），使用数字加字母表示比对结果，如 M 表示
                        match/mismatch，I 表示 insertion，D 表示
                        deletion等，数字表示碱基个数，即 42M4I5M
                        为该序列42个碱基匹配，4个 insertion，5个碱基匹配
                      </p>
                      <p>7. RNEXT，mate 的名称，如果没有 mate，用 * 表示</p>
                      <p>8. PNEXT，mate 的位置，如果没有 mate，用 0 表示</p>
                      <p>
                        9. TLEN， paired reads 间的距离，当 mate
                        序列位于本序列上游时该值为负值，如果比对区域仅有一个区段，或者不可用时，此处为0
                      </p>
                      <p>10.SEQ，read 序列</p>
                      <p>11.QUAL，read 质量</p>
                      <p>
                        12.Optional
                        Fields，可选字段，格式如：TAG:TYPE:VALUE，其中 TAG
                        由两个大写字母组成，每个 TAG 代表一类信息，如 AS
                        表示匹配的得分，XS 表示第二好的匹配得分，YS表示 mate
                        序列匹配的得分等，TYPE 表示 TAG
                        对应值的类型，可以是字符串（Z）、整数（i）等
                      </p>

                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        RPKM / FPKM
                      </p>
                      <p>
                        不同样品过滤后获得的数据量不可能完全一致，不同基因长度也有很大差异。为了能够在样品内（不同基因）以及样品间（不同分组）比较基因的表达量，
                        需要采用 FPKM 对表达量进行标准化（Normalization）。
                      </p>
                      <p>
                        FPKM（Fragments Per Kilobase Million），为每百万 Reads
                        中来自某一基因每千碱基长度的 Reads
                        数目，是一种普遍采用的基因表达量标准化方法，这种方法同时考虑了测序深度和基因长度对基因表达量计数的影响。其计算公式如下所示：
                      </p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <img src={introduce_first} alt="introduce_first" />
                      </div>
                      <p>
                        目前以FPKM为基准的表达量标准化方法逐渐被其他统计学方法所取代，但是作为一种绝对化的标准化方法，其生物学意义明确，利于不同项目之间比较。在有参转录组当中，
                        我们一般认为 FPKM&gt;1
                        的基因是表达的。这个阈值是主流杂志推荐的，
                        也能够很好的反应基因的表达水平。
                      </p>
                      <p>
                        此外，也可通过 RPKM 值描述基因表达量，FPKM 与 RPKM
                        计算方法基本一致，不同点在于： 对于 Pair-End 测序，每个
                        Fragments 会有两个 Reads，FPKM 只计算两个 Reads
                        能比对到同一个转录本的 Fragments 数量， RPKM
                        计算是比对到转录本的 Reads 数量。
                      </p>

                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        GFF /GTF 格式
                      </p>
                      <p>
                        gff 格式是一种 Sanger 研究所定义的，可以简单方便地描述
                        DNA、RNA
                        以及蛋白质序列的特征的数据格式，已经成为序列注释的通用格式，许多软件都支持输入或者输出
                        gff
                        格式。每一行代表一个特征条目（如基因、转录本、CDS、exon
                        等），每行有9列，以 Tab
                        为分割符，每列分别列出该特征条目的一些信息。 gff
                        可用文本编辑软件打开（如写字板、UltraEdit 、EditPlus
                        等工具）。目前 gff 的最新版本是版本3。示例如下：
                      </p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <Table
                          columns={commonTerms_columns1}
                          dataSource={commonTerms_data1}
                          pagination={false}
                        />
                      </div>
                      <p>1. 序列编号，可能是染色体或者 scaffold 的名称</p>
                      <p>2. 来源，产生这一特征条目的程序、数据库或者项目</p>
                      <p>
                        3. 类型，如
                        gene，transcript，CDS，mRNA，exon，five/three_prime_utr，start/stop_codon等
                      </p>
                      <p>
                        4. 起始位点，这一特征条目在序列上的起始位置，从1开始计数
                      </p>
                      <p>
                        5.
                        终止位点，这一特征条目在序列上的终止位置，不能大于序列的长度
                      </p>
                      <p>
                        6.
                        得分，是注释信息可能性的说明，可以是序列相似性比对时的
                        E-values 值或者基因预测是的 P-values 值。“.”表示为空
                      </p>
                      <p>7. 序列的方向， + 表示正义链, - 反义链 , ? 表示未知</p>
                      <p>
                        8. 相位，仅对类型为 “CDS”的条目有效，有效值为0、1、2，0
                        表示这一特征条目的第一个碱基是一个密码子的第一个碱基，1
                        表示这一特征条目的第二个碱基是一个密码子的第一个碱基，以此类推
                      </p>
                      <p>
                        9.
                        属性，以多个键值对组成的注释信息描述，键与值之间用“=”，不同的键值对用“;”隔开，一个键可以有多个值，不同值用“,”分割。键可以为ID（该特征条目的编号，在一个gff文件中必须唯一），Name（该特征条目的名称，可以重复），Parent（该特征条目的父级特征条目，值为父级特征条目的编号，比如外显子所属的转录本编号，转录本所属的基因的编号。值可以为多个）等
                      </p>
                      <p>
                        gtf 格式与 gff
                        格式前8列基本相同，不同之处在于第9列，虽然同样是标签与值配对的情况，但
                        gtf
                        格式的标签与值之间以空格分开，且每个属性之后都要有分号;（包括最后一个属性），而且第9列必须以
                        gene_id 以及 transcript_id 开头。
                      </p>
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        可变剪切事件
                      </p>
                      <p>
                        可变剪切（或选择性剪切）指有些基因的一个mRNA前体通过不同的剪接方式（选择不同的剪接位点）产生不同的mRNA剪接异构体。一般认为，可变剪接有5种基本形式：①内含子保留；②可变的5’端；③可变的3’端；④跳过外显子；⑤互斥外显子(一组外显子中只能有一个表达)。也有分为7种形式的，即以上5种可变剪切形式加上可变的第一个或最后一个外显子，而这两种形式更有可能是可变启动子、可变polyA位点造成的。如下图：
                      </p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <img
                          src={appendixPage_four}
                          alt="introduce_first"
                          style={{ width: "70%" }}
                        />
                      </div>
                      <p>ASprofile 软件则将可变剪接事件分为12类：</p>
                      <p>
                        1）TSS: Alternative 5' first exon，可变的第一个外显子
                      </p>
                      <p>
                        2）TTS: Alternative 3' last exon ，可变的最后一个外显子
                      </p>
                      <p>3）SKIP: Skipped exon，跳过单个外显子</p>
                      <p>
                        4）XSKIP: Approximate SKIP，跳过单个外显子（模糊边界）
                      </p>
                      <p>5）MSKIP: Multi-exon SKIP，跳过多个外显子</p>
                      <p>
                        6）XMSKIP: Approximate MSKIP，跳过多个外显子（模糊边界）
                      </p>
                      <p>7）IR: Intron retention，单个内含子保留</p>
                      <p>8）XIR: Approximate IR，单个内含子保留（模糊边界）</p>
                      <p>9）MIR: Multi-IR，多个内含子保留</p>
                      <p>
                        10）XMIR: Approximate MIR，多个内含子保留（模糊边界）
                      </p>
                      <p>11）AE: Alternative exon ends，exon 的5'或3'端可变</p>
                      <p>
                        12）XAE: Approximate AE，exon的5'或3'端可变（模糊边界）
                      </p>
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        FASTA 格式
                      </p>
                      <p>
                        在生物信息学中，FASTA格式（又称为Pearson格式），是一种基于文本用于表示核苷酸序列或氨基酸序列的格式，可用文本编辑软件打开（如写字板、UltraEdit
                        、EditPlus等工具）。序列文件的第一行是由大于号“&gt;”或分号“;”打头的任意文字说明（习惯常用“&gt;”作为起始），用于序列标记。从第二行开始为序列本身，只允许使用既定的核苷酸或氨基酸编码符号。通常核苷酸符号大小写均可，而氨基酸常用大写字母。文件每行的字母一般不应超过80个字符。示例如下：
                        (一组外显子中只能有一个表达)。也有分为7种形式的，即以上5种可变剪切形式加上可变的第一个或最后一个外显子，而这两种形式更有可能是可变启动子、可变polyA位点造成的。如下图：
                      </p>

                      <p>&gt;Seq1</p>
                      <p>
                        ADQLTEEQIAEFKEAFSLFDKDGDGTITTKELGTVMRSLGQNPTEAELQDMINEVDAD*
                      </p>
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        Class Code
                      </p>
                      <p>
                        Class Code 是 Stringtie
                        给予拼接后的转录本与已知基因和转录本的位置关系的描述。
                      </p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <Table
                          columns={commonTerms_columns3}
                          dataSource={commonTerms_data3}
                          pagination={false}
                          bordered
                        />
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="tenth_node_five"
                    >
                      常见问题
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        <a>
                          问：结果文件中 static 和 images 文件夹是干什么的？
                        </a>
                      </p>
                      <p>
                        答：static
                        文件夹下是网页格式所需的静态文件，不包含结果相关内容，static
                        下的文件请不要改动，否则将会影响网页报告的内容展示。在
                        images 文件夹下有所有图片的 png
                        格式，其所属分析内容及对应 pdf
                        在每一章节下的“结果文件”中均写明了，如果修改或移动
                        images
                        文件夹及里面的内容同样也会影响网页报告的内容展示。
                      </p>
                      <p>
                        <a>
                          问：当 PCA
                          分析、样本相关性检验和聚类分析热图的聚类结果不同时哪个更可靠？
                        </a>
                      </p>
                      <p>
                        答：PCA
                        分析和样本相关性检验均基于样品所有基因的表达量，而聚类热图是基于差异基因的表达量对样品和基因双向聚类，两者针对的问题不同。而如果
                        PCA 和样品相关性检验的聚类结果不一致，则以 PCA
                        聚类结果为准，因为 PCA
                        分析中会保留对样品贡献大的基因的信息，而样品相关性检验则对所有基因作相同的处理，PCA
                        聚类结果更精确。
                      </p>
                      <p>
                        <a>
                          问：为什么派森诺在差异分析时使用 p value 而不使用
                          校正后的 p value 来筛选？
                        </a>
                      </p>
                      <p>
                        答：因为 DESeq2 的 p value 计算方法已经非常严格了，使用
                        p value 足以作为筛选标准，如果使用校正后的 p value
                        来筛选可能筛选出较少的差异基因 / LncRNA /
                        CircRNA，甚至没有。如果筛选出的差异基因 / LncRNA /
                        CircRNA 数目较多，可以通过调整 p value
                        来减少筛选出的差异基因的数目。
                      </p>
                      <p>
                        <a>
                          问：能否修改筛选条件以获得不同数目的差异基因 / LncRNA
                          / CircRNA？
                        </a>
                      </p>
                      <p>
                        答：可以，差异表达是一个相对的概念，可通过修改筛选条件获取期望的差异基因
                        / LncRNA / CircRNA 数目，不过一般推荐使用 pvalue &lt;
                        0.05 和 |log2FoldChange|&gt;1。
                      </p>
                      <p>
                        <a>
                          问：能否只使用部分基因 / LncRNA / CircRNA 做差异分析？
                        </a>
                      </p>
                      <p>
                        答：不能，差异分析是基于所有基因 / LncRNA / CircRNA
                        作为背景做的，如果使用部分基因 / LncRNA / CircRNA
                        做差异分析，则会丢失整体的信息，如测序深度、reads
                        分布特征等，从而产生偏差。
                      </p>
                      <p>
                        <a>
                          问：为什么有的基因 / LncRNA / CircRNA
                          在两个样本中表达量差别很大，却不属于显著差异的基因 /
                          LncRNA / CircRNA ？
                        </a>
                      </p>
                      <p>
                        答：因为显著差异是一个基于统计学的概念，不能直观地通过表达量的大小来判断基因
                        / LncRNA / CircRNA
                        是否显著差异，而需要在整体的基础上进行计算后判断。
                      </p>
                      <p>
                        <a>
                          问：聚类分析热图能否调整基因 / LncRNA / CircRNA
                          或样品的顺序？
                        </a>
                      </p>
                      <p>
                        答：不能，聚类分析热图是根据表达量自动聚类形成的，相似的基因
                        / LncRNA / CircRNA
                        或样品会被聚在一起，其结果代表了样品或基因 / LncRNA /
                        CircRNA 间的距离。
                      </p>
                      <p>
                        <a>问：GO 功能富集和 GO 功能分类有何区别？</a>
                      </p>
                      <p>
                        答：GO 功能分类是将基因注释到相应功能的 GO 分类下，而 GO
                        功能富集分析则是将功能相似的基因集通过统计学检验算法富集到一起，从而方便研究具有某一类功能的基因。
                      </p>
                      <p>
                        <a>
                          问：为什么派森诺在差异基因 KEGG
                          富集分析结果中只提供代谢通路图的链接而不直接提供代谢通路图？
                        </a>
                      </p>
                      <p>
                        答：第一，图片格式所占空间会很大；第二，在链接到的 KEGG
                        网页上会提供更丰富的内容，鼠标悬停在节点上会出现该节点的编号等信息，点击节点将会跳转到节点的详细信息，还可通过选择物种查看相应物种特有的代谢通路，如果想保存代谢通路图，则可用鼠标右键点击图片保存。
                      </p>
                    </div>
                  </div>
                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="tenth_node_six"
                    >
                      参考文献
                    </h3>
                    <div className="details-contents-body-contents">
                      <div className="reference-container2">
                        <div className="details-content">
                          <div className="body-contents">
                            {transReferenceList.map(item => {
                              return <p key={item.key}>{item.detail}</p>;
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div> */}
              </div>
            </div>
            <div className="right-contents" id="title-list">
              <Collapse
                bordered={false}
                defaultActiveKey={["first_title", "second_title"]}
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
              >
                <Panel
                  header="1. 项目整体流程概况"
                  key="first_title"
                  style={customPanelStyle}
                >
                  <div className="panel-container">
                    <div className="panel-list">
                      <p
                        className="project_detail"
                        onClick={() => this.scrollClick("project_detail")}
                      >
                        项目信息
                      </p>
                      <p
                        className="analysis_process"
                        onClick={() => this.scrollClick("analysis_process")}
                      >
                        分析流程
                      </p>
                    </div>
                  </div>
                </Panel>
                <Panel
                  header="2. 项目分析结果"
                  key="second_title"
                  style={customPanelStyle}
                >
                  <div className="panel-container">
                    {titleDataBsa.map((item, index) => {
                      return (
                        <div className="panel-item" key={item.key + index}>
                          <div className="item-title" key={item.key}>
                            {item.title}
                          </div>
                          <div className="panel-list">
                            {item.children.map(items => {
                              return (
                                <p
                                  key={items.key}
                                  style={{ color: items.color }}
                                  onClick={() => {
                                    this.scrollClick(items.key);
                                  }}
                                  className={`${items.key}`}
                                >
                                  {items.title}
                                </p>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Panel>
              </Collapse>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default BsaPrintPreview;
