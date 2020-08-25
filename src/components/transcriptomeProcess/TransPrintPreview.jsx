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
  titleDataTrans,
  first_data,
  customPanelStyle,
  icon_style,
  icon_style_title,
  router_obj_trans
} from "../analysisProcess/printPreviewData";
import "../../style/printPreview";
import api from "../../fetch/transcriptome";
import manageApi from "../../fetch/manageApi";

const apiType = {
  tec_transcriptome: manageApi.trans_inner,
  transcriptome: api.project_info,
  com_transcriptome: manageApi.shared_trans
};
const introduce_first = require("../../image/introduce-first.png");
const introduce_second = require("../../image/introduce-second.png");
const introduce_third = require("../../image/introduce-third.png");
const introduce_fourth = require("../../image/introduce-fourth.png");
const columns = [
  {
    title: "优先级",
    dataIndex: "name",
    key: "name",
    align: "center"
  },
  {
    title: "Code",
    dataIndex: "code",
    key: "code",
    align: "center"
  },
  {
    title: "描述",
    dataIndex: "des",
    key: "des",
    align: "center"
  }
];

const data = [
  {
    key: "1",
    name: "1",
    code: "=",
    des: "内含子链完全匹配"
  },
  {
    key: "2",
    name: "2",
    code: "c",
    des: "包含"
  },
  {
    key: "3",
    name: "3",
    code: "j",
    des: "潜在的新转录本：至少有一个与已知转录本共享的可变剪切位点"
  },
  {
    key: "4",
    name: "4",
    code: "e",
    des:
      "一个外显子片段覆盖了一个已知外显子和至少10bp的已知内含子，可能是 mRNA 前体片段"
  },
  {
    key: "5",
    name: "5",
    code: "i",
    des: "转录本片段完全在一个已知内含子中"
  },
  {
    key: "6",
    name: "6",
    code: "o",
    des: "在外显子水平上基本覆盖一个已知转录本"
  },
  {
    key: "7",
    name: "7",
    code: "p",
    des: "可能是聚合酶产生的片段（包含在一个已知转录本的2k bases以内）"
  },
  {
    key: "8",
    name: "8",
    code: "r",
    des:
      "重复片段，当参考基因组序列有soft-masked碱基，并且转录本50%的碱基是小写时"
  },
  {
    key: "9",
    name: "9",
    code: "u",
    des: "未知片段，处在基因间区的转录本"
  },
  {
    key: "10",
    name: "10",
    code: "x",
    des: "外显子覆盖到已知基因的反链上"
  },
  {
    key: "11",
    name: "11",
    code: "s",
    des: "转录本的一个内含子覆盖到一个已知内含子的反链上，可能是比对错误导致的"
  },
  {
    key: "12",
    name: "12",
    code: "",
    des: "包含多种情况"
  }
];
const { Panel } = Collapse;

class TransPrintPreview extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      first_data: first_data,
      titleDataTrans: titleDataTrans,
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
        if (localStorage.getItem("documentHiddenTrans") == "false") {
          window.location.reload();
        }
      } else {
        localStorage.setItem("documentHiddenTrans", true);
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
    // handleFetchPostJson(apiType[param.type], param).then(({ data }) => {
    //   if (data.code === 2000) {
    //     console.log(data);
    //     first_data[0]["detail"] = data.project_info.project_id;
    //     first_data[1]["detail"] = data.project_info.contract_id;
    //     first_data[2]["detail"] = data.project_info.iproject_id;
    //     first_data[3]["detail"] = data.project_info.project_name;
    //     first_data[4]["detail"] = data.project_info.project_class;
    //     first_data[5]["detail"] = data.project_info.project_description;
    //     first_data[6]["detail"] = data.project_info.project_type;
    //     first_data[7]["detail"] = data.project_info.project_endtime
    //       ? formatDate(new Date(data.project_info.project_endtime))
    //       : "--";

    //     this.setState({
    //       first_data
    //     });
    //   } else {
    //     message.error(data.message);
    //   }
    // });
    this.getPageInfo();
  }

  scrollHandle() {
    const rightContents = document.querySelector(".right-contents");
    if (rightContents !== null) {
      let scrollY = window.scrollY,
        { nodeListId, titleDataTrans } = this.state;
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
            for (let j = 0; j < titleDataTrans.length; j++) {
              for (let n = 0; n < titleDataTrans[j].children.length; n++) {
                titleDataTrans[j].children[n]["color"] = "rgba(0,0,0,0.6)";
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
            for (let j = 0; j < titleDataTrans.length; j++) {
              for (let n = 0; n < titleDataTrans[j].children.length; n++) {
                if (nodes.id === titleDataTrans[j].children[n].key) {
                  titleDataTrans[j].children[n]["color"] = "rgba(29,106,242,1)";
                } else {
                  titleDataTrans[j].children[n]["color"] = "rgba(0,0,0,0.6)";
                }
              }
            }
          }

          this.setState({
            titleDataTrans: titleDataTrans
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
      }&user_name=${localStorage.getItem("userName")}&analysis_type=trans`
    ).then(res => {
      if (res.data.code === 2000) {
        console.log(res.data);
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
      toc: titleDataTrans,
      analysis_type: "trans"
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
      "menuChangetranscriptomeProcess",
      JSON.stringify([parent])
    );
    sessionStorage.setItem("transcriptomeProcess", child);
    window.open(`transcriptomeProcess/${parent}/${child}`);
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
    const { titleDataTrans, first_data, download_loading } = this.state;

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
          <span className="center-text">转录组分析报告</span>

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
          {/* <Tooltip placement="bottom" title="下载文件">
            <span className="print-down" onClick={this.downloadReport}>
              <IconFont
                icon="icon-line_download"
                style={{ fontSize: 26, fonteWeight: 500 }}
              />
            </span>
          </Tooltip> */}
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
                      1)
                      首先对高通量测序的原始下机数据根据序列质量进行初步筛查；对问题样本进行重测、补测。
                    </p>
                    <p>
                      2)
                      通过质量初筛的原始序列按照index和Barcode信息，进行文库和样本划分，并去除barcode序列。
                    </p>
                    <p>
                      3) 按照QIIME2
                      dada2分析流程或Vsearch软件的分析流程进行序列去噪或OTU聚类。
                    </p>
                    <p>
                      4)
                      对各样本(组)在不同物种分类学水平的具体组成进行展示，了解整体概况。
                    </p>
                    <p>
                      5)
                      根据ASV/OTU在不同样本中的分布，评估每个样本的Alpha多样性水平，并通过稀疏曲线反映测序深度是否合适。
                    </p>
                    <p>
                      6)
                      在ASV/OTU层面，计算各样本的距离矩阵，并通过多种非监督的排序、聚类手段，结合相应统计学检验方法，衡量不同样本(组)间的beta多样性差异
                      及差异显著性。
                    </p>
                    <p>
                      7)
                      在物种分类学组成层面，通过各种非监督、监督的排序、聚类和建模手段，结合相应统计学检验方法，进一步衡量不同样本(组)间的物种丰度组成差异，
                      并尝试寻找标志物种。
                    </p>
                    <p>
                      8)
                      根据物种在各样本中的组成分布，构建关联网络，计算拓扑指数，并尝试找出关键物种。
                    </p>
                    <p>
                      9) 根据16S rRNA、18S
                      rRNA和ITS基因测序结果，还可预测样本的菌群代谢功能，找出差异通路，并获得特定通路的物种组成。
                    </p>
                    <p>
                      10)
                      在以上结果的基础上，绘制具备论文发表水准的图表，并进行统计检验分析，分析结果文档可参见附录。
                    </p>
                    <div className="image-container">
                      <img
                        src={require("../../image/analysis-process.png")}
                        alt=""
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="left-detail-container" id="page-break">
                <h1 className="title-tips">2.项目分析结果</h1>
                <div className="details-contents">
                  <h2 className="details-contents-title">
                    2.1 原始数据处理与质控
                  </h2>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="first_node_one"
                    >
                      数据整理
                      {/* <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.rawDataQC.parent,
                            router_obj_trans.rawDataQC.child_first
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span> */}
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
                      id="first_node_one_one"
                    >
                      数据过滤
                      {/* <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.rawDataQC.parent,
                            router_obj_trans.rawDataQC.child_second
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span> */}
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
                      id="first_node_four"
                    >
                      碱基质量分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.rawDataQC.parent,
                            router_obj_trans.rawDataQC.child_third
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
                      id="first_node_five"
                    >
                      碱基含量分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.rawDataQC.parent,
                            router_obj_trans.rawDataQC.child_fourth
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
                      id="first_node_six"
                    >
                      Reads平均质量分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.rawDataQC.parent,
                            router_obj_trans.rawDataQC.child_fifth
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
                      比对结果统计
                      {/* <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.mapStat.parent,
                            router_obj_trans.mapStat.child_first
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span> */}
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
                        比例一般会高于70%。Mapping比例较低时的原因可能是：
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
                </div>

                <div className="details-contents" id="page-break">
                  <h2 className="details-contents-title">2.3 比对结果质控</h2>
                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="third_node_one"
                    >
                      基因覆盖均一度
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.mapQC.parent,
                            router_obj_trans.mapQC.child_first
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
                      饱和度分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.mapQC.parent,
                            router_obj_trans.mapQC.child_second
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
                      比对区域分布统计
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.mapQC.parent,
                            router_obj_trans.mapQC.child_third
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
                  <h2 className="details-contents-title">2.4 表达量分析</h2>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fourth_node_one"
                    >
                      表达量分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.expressionAnalysis.parent,
                            router_obj_trans.expressionAnalysis.child_first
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
                      表达量区间统计
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.expressionAnalysis.parent,
                            router_obj_trans.expressionAnalysis.child_second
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
                      样本已知基因类型分布
                      {/* <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.expressionAnalysis.parent,
                            router_obj_trans.expressionAnalysis.child_third
                          );
                        }}
                      >
                        <IconFont
                          icon="icon-proceed"
                          style={icon_style_title}
                        />
                      </span> */}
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

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fourth_node_four"
                    >
                      FPKM密度分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.expressionAnalysis.parent,
                            router_obj_trans.expressionAnalysis.child_fourth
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
                        一般认为转录组的表达分析包括三个水平层面，即基因表达水平，转录本表达水平，外显子表达水平。同一个基因不同剪切形式的表达，可能引起截然不同的生物学效应。FPKM密度分布能整体地考察样品所有基因的表达量模式，一般来说中等表达的基因占绝大多数，低表达和高表达的基因占一小部分。
                      </p>

                      <div className="image-details">
                        {this.state.fpkmDensity_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.fpkmDensity_img.map(item => {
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
                        {this.state.fpkmDensity_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            密度图：横坐标为基因的log10( FPKM
                            )值，纵坐标为对应表达量的基因分布密度;
                            <br />
                            小提琴图：盒型中间的横线是中位数，盒型的上下边缘为75%，上下限为90%。外部形状为核密度估计。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fourth_node_five"
                    >
                      相关性分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.expressionAnalysis.parent,
                            router_obj_trans.expressionAnalysis.child_fifth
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
                        样品间基因表达水平相关性是检验实验可靠性和样本选择是否合理的重要指标，在做差异表达分析之前，应先检查样品间基因的表达水平相关性。
                      </p>
                      <p>
                        我们用皮尔逊相关系数表示样品间基因的表达水平相关性，相关系数越接近1，表明样品之间表达模式的相似度越高。一般来说，相关系数在0.8-1之间属于极强相关，如果生物学重复的样本之间相关系数低于0.8，表示样品之间的相关性较低。
                      </p>

                      {this.state.correlation_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">相关性分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.correlation_columns}
                              dataSource={this.state.correlation_table}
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
                        {this.state.correlation_img.map(item => {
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
                        {this.state.correlation_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            左侧和上侧为样本聚类情况，图中右侧和下侧为样本名称，不同颜色的方块代表两个样本的相关性高低情况。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fourth_node_six"
                    >
                      PCA分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.expressionAnalysis.parent,
                            router_obj_trans.expressionAnalysis.child_sixth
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
                        PCA 主成分分析（PrincipalComponents
                        Analysis），通过线性变换，将高维数据降低至二维或三维，同时保持各方差贡献最大的特征，即降低数据复杂度。当有多个样品时，我们使用R语言的DESeq软件包，根据表达量对各样品进行
                        PCA 主成分分析。PCA
                        分析可以把相似的样本聚到一起，距离越近表明样本间相似性越高。
                      </p>

                      {this.state.PCA_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">PCA分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.PCA_columns}
                              dataSource={this.state.PCA_table}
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
                        {this.state.PCA_img.map(item => {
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
                        {this.state.PCA_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标为第一主成分，纵坐标为第二主成分。在图中的不同形状表示不同的样品，不同的颜色表示不同的分组。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="details-contents" id="page-break">
                  <h2 className="details-contents-title">2.5 表达差异分析</h2>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fifth_node_one"
                    >
                      差异表达分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.diffExpAnalysis.parent,
                            router_obj_trans.diffExpAnalysis.child_first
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
                      差异表达结果统计
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.diffExpAnalysis.parent,
                            router_obj_trans.diffExpAnalysis.child_second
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
                      火山图
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.diffExpAnalysis.parent,
                            router_obj_trans.diffExpAnalysis.child_third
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
                      聚类分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.diffExpAnalysis.parent,
                            router_obj_trans.diffExpAnalysis.child_fourth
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
                      趋势分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.diffExpAnalysis.parent,
                            router_obj_trans.diffExpAnalysis.child_fifth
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

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fifth_node_six"
                    >
                      差异基因韦恩图
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.diffExpAnalysis.parent,
                            router_obj_trans.diffExpAnalysis.child_sixth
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
                        根据差异分析的结果，统计各比较组之间的共有特有差异基因数量。韦恩图（仅提供两组、
                        三组、
                        四组和五组比较的韦恩图）展示了各比较组间差异基因的个数，以及比较组间的重叠关系，Upset图（仅提供两组以上比较的矩阵图）展示了两两比较组间共有的差异基因数目。(比如样本的来源，实验的分组)，尽可能地按照它们的变化规律提取原始数据中与之相关的变化模式，而不关注其它无关的数据信息。比如在LEfSe分析中使用的LDA分析就是一种基于监督的模式识别方法。(比如样本的来源，实验的分组)，尽可能地按照它们的变化规律提取原始数据中与之相关的变化模式，而不关注其它无关的数据信息。比如在LEfSe分析中使用的LDA分析就是一种基于监督的模式识别方法。
                      </p>
                      {this.state.venn_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">差异基因表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.venn_columns}
                              dataSource={this.state.venn_table}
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
                        {this.state.venn_img.map(item => {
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
                        {this.state.venn_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            1. Upset图：number in each set
                            表示每个比较组鉴定到的全部差异基因的数目，number of
                            each
                            intersection表示多个比较组鉴定到的共有差异基因的数目，横坐标一个点表示该比较组鉴定到的特有差异基因的数目，横坐标多个点连线表示连线的多个比较组鉴定到的共有差异基因的数目；
                            <br />
                            2.
                            维恩图：各个圈中的数字之和代表该比较组合的差异基因总个数，圆圈交叠的部分表示两个比较组之间共有的差异基因。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fifth_node_seven"
                    >
                      基因组圈图
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.diffExpAnalysis.parent,
                            router_obj_trans.diffExpAnalysis.child_seventh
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
                        使用R语言Circlize包，根据基因组信息和RNA差异表达分析结果，在基因组上标记差异表达的RNA，来绘制基因组圈图，它可以反应不同比较组之间的差异基因在染色体上的分布情况。
                      </p>
                      <div className="image-details">
                        {this.state.genomeCircos_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.genomeCircos_img.map(item => {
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
                        {this.state.genomeCircos_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            最外圈是染色体条带，从外向内为不同差异分析的差异表达分析结果。红色和绿色分别为上调和下调基因的
                            log2FoldChange 值的柱状图，灰色为无差异表达基因的
                            log2FoldChange 值的散点图。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fifth_node_eight"
                    >
                      蛋白网络互作分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.diffExpAnalysis.parent,
                            router_obj_trans.diffExpAnalysis.child_eighth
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
                        蛋白互作网络分析简称PPI分析，是揭示基因之间互作关系的分析。分析使用STRING
                        数据库进行互作关系的预测。STRING 数据库(Search3 Tool for
                        theRetrieval of Interacting
                        Genes/Proteins)是EMBL开发的蛋白质互作数据库，https://string-db.org/cgi/input.pl，该数据库从最有力的实验证据到数据挖掘、同源预测的蛋白质互作关系都有收录。
                      </p>
                      <p>
                        PPI分析可以对目标基因集进行互作关系的探索，从基因集中筛选关键基因，进一步缩小目标的范围，是数据挖掘的重要组成。我们依据STRING数据库进行蛋白互作分析，以此揭示目的基因之间的作用关系。当STRING数据库中收录该物种的PPI信息时，我们根据基因差异表达分析结果，直接数据库中筛选含有差异基因并且Score&gt;0.95的PPI作用对。当网络过大或过小时，可调节Score值。
                      </p>
                      <p>
                        当STRING数据库中没有该物种的PPI信息时，我们选择相近物种与该物种的蛋白质序列进行比对，进而得到该物种的蛋白质之间的相互关系。然后再筛选含有差异基因并且Score&gt;0.95的PPI作用对。最终获得所有目的基因之间相互关系（*PPI.network.txt），通过Cytoscape进行做图。
                      </p>

                      {this.state.PPI_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">蛋白网络互作分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.PPI_columns}
                              dataSource={this.state.PPI_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Node：网络中基因节点名称
                            Regulation：对应基因的上下调类型
                            Type：基因类型为mRNA
                          </div>
                        </div>
                      )}
                      <div className="image-details">
                        {this.state.PPI_table.length === 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.PPI_img.map(item => {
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
                        {this.state.PPI_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            图为蛋白质互作网络与表达量结合的网络图，图中的点为基因（对应的蛋白质），其中up表示上调基因，down表示下调基因
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="fifth_node_ninth"
                    >
                      外显子差异分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.diffExpAnalysis.parent,
                            router_obj_trans.diffExpAnalysis.child_ninth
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
                        使用DEXSeq包来分析RNA-seq实验数据中外显子使用（exonusage）差异，这里外显子使用差异指的是由于实验条件导致的外显子使用上的差异。DEXSeq内部调用DESeq2软件进行分析，其分析原理与DESeq2软件相同。
                      </p>
                      <p>
                        DEU（differentialexon
                        usage）基本思想是，针对每个样本的外显子（或部分外显子），我们统计比对到该外显子的read数和比对到同一基因（包含多个转录本）其他外显子的read数，然后计算这两个统计数的比值，最后根据不同实验条件下的比值变化情况，推导出相对的exon
                        usage改变。对于基因内的一个外显子，该exon
                        usage同步于该exon被剪接到转录组（可变剪接）的比例，它也包含了发生在转录本5’端和3’端的可导致转录本边界的差异性的exon
                        usage的可变剪接。因此，DEU（Bydifferential exon
                        usage）相比于可变剪接更直观。&gt;0.95的PPI作用对。当网络过大或过小时，可调节Score值。
                      </p>

                      {/* {this.state.exonDEXSeq_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">外显子差异分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.exonDEXSeq_columns}
                              dataSource={this.state.exonDEXSeq_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            GeneID: 基因ID featureID：外显子位数
                            exonBaseMean：平均表达量 dispersion：离差
                            stat：统计量 pvalue：显著性p值 padj：BH矫正p值
                            log2fold_*_*：组间差异倍数取log值
                            genomicData.seqnames：在基因组上的位置
                          </div>
                        </div>
                      )} */}
                      <div className="image-details">
                        {this.state.exonDEXSeq_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.exonDEXSeq_img.map(item => {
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
                        {this.state.exonDEXSeq_img.length !== 0 && (
                          <div className="image-tips image-tip1">
                            横坐标为平均表达量，纵坐标为log2FoldChange，红色为显著差异（padj&lt;0.05）结果
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="details-contents" id="page-break">
                  <h2 className="details-contents-title">2.6 富集分析</h2>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="sixth_node_one"
                    >
                      GO富集分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.enrichment.parent,
                            router_obj_trans.enrichment.child_first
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
                      id="sixth_node_one_one"
                    >
                      KEGG富集分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.enrichment.parent,
                            router_obj_trans.enrichment.child_second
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
                  <h2 className="details-contents-title">2.7 结构分析</h2>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="seventh_node_one"
                    >
                      转录本拼接
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.structure.parent,
                            router_obj_trans.structure.child_first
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
                      新转录本分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.structure.parent,
                            router_obj_trans.structure.child_second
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
                          columns={columns}
                          dataSource={data}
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
                      UTR优化分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.structure.parent,
                            router_obj_trans.structure.child_third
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
                      差异可变剪切分析
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.structure.parent,
                            router_obj_trans.structure.child_fourth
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
                  <h2 className="details-contents-title">2.8 变异检测</h2>
                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="eighth_node_one"
                    >
                      SNP
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.variantions.parent,
                            router_obj_trans.variantions.child_first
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
                      InDel
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.variantions.parent,
                            router_obj_trans.variantions.child_second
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
                      Annovar注释
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.variantions.parent,
                            router_obj_trans.variantions.child_third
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
                      突变类型统计
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.variantions.parent,
                            router_obj_trans.variantions.child_fourth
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
                  <h2 className="details-contents-title">2.9 转录因子分析</h2>
                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="ninth_node_one"
                    >
                      转录因子家族分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.tf.parent,
                            router_obj_trans.tf.child_first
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
                      差异表达转录因子分布
                      <span
                        onClick={() => {
                          this.directTo(
                            router_obj_trans.tf.parent,
                            router_obj_trans.tf.child_second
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
                    {titleDataTrans.map((item, index) => {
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

export default TransPrintPreview;
