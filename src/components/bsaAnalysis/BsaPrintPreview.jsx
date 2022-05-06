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

const { Panel } = Collapse;
class BsaPrintPreview extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      first_data: first_data,
      titleDataBsa: titleDataBsa,

      type: "",
      project_id: "",
      download_loading: false,

      rawSummary_table: [],
      rawSummary_columns: [],
      cleanSummary_table: [],
      cleanSummary_columns: [],
      ref_table: [],
      ref_columns: [],
      mappingStat_table: [],
      mappingStat_columns: [],
      mappingDepthCov_table: [],
      mappingDepthCov_columns: [],
      snpStat_table: [],
      snpStat_columns: [],
      snpAnnotationStat_table: [],
      snpAnnotationStat_columns: [],
      indelStat_table: [],
      indelStat_columns: [],
      indelLengthDistribution_table: [],
      indelLengthDistribution_columns: [],
      indelAnnotationStat_table: [],
      indelAnnotationStat_columns: [],
      snpIndexCalc_table: [],
      snpIndexCalc_columns: [],
      snpIndexTarget_table: [],
      snpIndexTarget_columns: [],
      snpIndexTargetGo_table: [],
      snpIndexTargetGo_columns: [],
      snpIndexTargetKegg_table: [],
      snpIndexTargetKegg_columns: [],
      edCalc_table: [],
      edCalc_columns: [],
      edTarget_table: [],
      edTarget_columns: [],
      edTargetGo_table: [],
      edTargetGo_columns: [],
      edTargetKegg_table: [],
      edTargetKegg_columns: [],
      gpsCalc_table: [],
      gpsCalc_columns: [],
      gpsPlot_table: [],
      gpsPlot_columns: [],
      gpsTarget_table: [],
      gpsTarget_columns: [],
      gpsTargetGo_table: [],
      gpsTargetGo_columns: [],
      gpsTargetKegg_table: [],
      gpsTargetKegg_columns: [],
      mutmapCalc_table: [],
      mutmapCalc_columns: [],
      mutmapTarget_table: [],
      mutmapTarget_columns: [],
      mutmapTargetGo_table: [],
      mutmapTargetGo_columns: [],
      mutmapTargetKegg_table: [],
      mutmapTargetKegg_columns: [],
      targetRegion_table: [],
      targetRegion_columns: [],
      targetGo_table: [],
      targetGo_columns: [],
      targetKegg_table: [],
      targetKegg_columns: [],
      targetSitePrimer_table: [],
      targetSitePrimer_columns: [],
      targetSequence_table: [],
      targetSequence_columns: [],

      perBaseQuality_img: [],
      perSeqQuality_img: [],
      perBaseSeqContent_img: [],
      mappingDepthCov_img: [],
      snpStat_img: [],
      snpChrDistribution_img: [],
      baseBias_img: [],
      mutationType_img: [],
      snpAnnotationStat_img: [],
      indelStat_img: [],
      indelLengthDistribution_img: [],
      indelAnnotationStat_img: [],
      snpIndexPlot_img: [],
      snpIndexTarget_img: [],
      snpIndexTargetGo_img: [],
      snpIndexTargetKegg_img: [],
      edPlot_img: [],
      edTarget_img: [],
      edTargetGo_img: [],
      edTargetKegg_img: [],
      gpsPlot_img: [],
      gpsTarget_img: [],
      gpsTargetGo_img: [],
      gpsTargetKegg_img: [],
      mutmapPlot_img: [],
      mutmapTarget_img: [],
      mutmapTargetGo_img: [],
      mutmapTargetKegg_img: [],
      targetGo_img: [],
      targetKegg_img: []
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
        let dataSource = res.data.data;
        let rawSummary = dataReorganization(
          dataSource["1_rawDataQC"]["1.1_rawSummary"].table_data || [],
          false
        );
        let cleanSummary = dataReorganization(
          dataSource["1_rawDataQC"]["1.2_cleanSummary"].table_data || [],
          false
        );
        let ref = dataReorganization(
          dataSource["2_mapStat"]["2.1_ref"].table_data || [],
          false
        );
        let mappingStat = dataReorganization(
          dataSource["2_mapStat"]["2.2_mappingStat"].table_data || [],
          false
        );
        let mappingDepthCov = dataReorganization(
          dataSource["2_mapStat"]["2.3_mappingDepthCov"].table_data || [],
          false
        );
        let snpStat = dataReorganization(
          dataSource["3_snp"]["3.1_snpStat"].table_data || [],
          false
        );
        let snpAnnotationStat = dataReorganization(
          dataSource["3_snp"]["3.5_snpAnnotationStat"].table_data || [],
          false
        );

        let indelStat = dataReorganization(
          dataSource["4_Indel"]["4.1_indelStat"].table_data || [],
          false
        );
        let indelLengthDistribution = dataReorganization(
          dataSource["4_Indel"]["4.2_indelLengthDistribution"].table_data || [],
          false
        );
        let indelAnnotationStat = dataReorganization(
          dataSource["4_Indel"]["4.3_indelAnnotationStat"].table_data || [],
          false
        );
        let snpIndexCalc = dataReorganization(
          dataSource["5_snpIndex"]["5.1_snpIndexCalc"].table_data || [],
          false
        );
        let snpIndexTarget = dataReorganization(
          dataSource["5_snpIndex"]["5.3_snpIndexTarget"].table_data || [],
          false
        );
        let snpIndexTargetGo = dataReorganization(
          dataSource["5_snpIndex"]["5.4_snpIndexTargetGo"].table_data || [],
          false
        );
        let snpIndexTargetKegg = dataReorganization(
          dataSource["5_snpIndex"]["5.5_snpIndexTargetKegg"].table_data || [],
          false
        );

        let edCalc = dataReorganization(
          dataSource["6_ed"]["6.1_edCalc"].table_data || [],
          false
        );
        let edTarget = dataReorganization(
          dataSource["6_ed"]["6.3_edTarget"].table_data || [],
          false
        );
        let edTargetGo = dataReorganization(
          dataSource["6_ed"]["6.4_edTargetGo"].table_data || [],
          false
        );
        let edTargetKegg = dataReorganization(
          dataSource["6_ed"]["6.5_edTargetKegg"].table_data || [],
          false
        );

        let gpsCalc = dataReorganization(
          dataSource["7_gps"]["7.1_gpsCalc"].table_data || [],
          false
        );
        let gpsPlot = dataReorganization(
          dataSource["7_gps"]["7.2_gpsPlot"].table_data || [],
          false
        );
        let gpsTarget = dataReorganization(
          dataSource["7_gps"]["7.3_gpsTarget"].table_data || [],
          false
        );
        let gpsTargetGo = dataReorganization(
          dataSource["7_gps"]["7.4_gpsTargetGo"].table_data || [],
          false
        );
        let gpsTargetKegg = dataReorganization(
          dataSource["7_gps"]["7.5_gpsTargetKegg"].table_data || [],
          false
        );

        let mutmapCalc = dataReorganization(
          dataSource["8_mutmap"]["8.1_mutmapCalc"].table_data || [],
          false
        );
        let mutmapTarget = dataReorganization(
          dataSource["8_mutmap"]["8.3_mutmapTarget"].table_data || [],
          false
        );
        let mutmapTargetGo = dataReorganization(
          dataSource["8_mutmap"]["8.4_mutmapTargetGo"].table_data || [],
          false
        );
        let mutmapTargetKegg = dataReorganization(
          dataSource["8_mutmap"]["8.5_mutmapTargetKegg"].table_data || [],
          false
        );

        let targetRegion = dataReorganization(
          dataSource["9_targetRegion"]["9.1_targetRegion"].table_data || [],
          false
        );
        let targetGo = dataReorganization(
          dataSource["9_targetRegion"]["9.2_targetGo"].table_data || [],
          false
        );
        let targetKegg = dataReorganization(
          dataSource["9_targetRegion"]["9.3_targetKegg"].table_data || [],
          false
        );
        let targetSitePrimer = dataReorganization(
          dataSource["9_targetRegion"]["9.4_targetSitePrimer"].table_data || [],
          false
        );
        let targetSequence = dataReorganization(
          dataSource["9_targetRegion"]["9.5_targetSequence"].table_data || [],
          false
        );

        /***
         *
         *
         *
         *
         ***/
        let perBaseQuality_img =
          dataSource["1_rawDataQC"]["1.3_perBaseQuality"].image_list || [];
        let perSeqQuality_img =
          dataSource["1_rawDataQC"]["1.4_perSeqQuality"].image_list || [];
        let perBaseSeqContent_img =
          dataSource["1_rawDataQC"]["1.5_perBaseSeqContent"].image_list || [];
        let mappingDepthCov_img =
          dataSource["2_mapStat"]["2.3_mappingDepthCov"].image_list || [];
        let snpStat_img = dataSource["3_snp"]["3.1_snpStat"].image_list || [];
        let snpChrDistribution_img =
          dataSource["3_snp"]["3.2_snpChrDistribution"].image_list || [];
        let baseBias_img = dataSource["3_snp"]["3.3_baseBias"].image_list || [];
        let mutationType_img =
          dataSource["3_snp"]["3.4_mutationType"].image_list || [];
        let snpAnnotationStat_img =
          dataSource["3_snp"]["3.5_snpAnnotationStat"].image_list || [];
        let indelStat_img =
          dataSource["4_Indel"]["4.1_indelStat"].image_list || [];
        let indelLengthDistribution_img =
          dataSource["4_Indel"]["4.2_indelLengthDistribution"].image_list || [];
        let indelAnnotationStat_img =
          dataSource["4_Indel"]["4.3_indelAnnotationStat"].image_list || [];
        let snpIndexPlot_img =
          dataSource["5_snpIndex"]["5.2_snpIndexPlot"].image_list || [];
        let snpIndexTarget_img =
          dataSource["5_snpIndex"]["5.3_snpIndexTarget"].image_list || [];
        let snpIndexTargetGo_img =
          dataSource["5_snpIndex"]["5.4_snpIndexTargetGo"].image_list || [];
        let snpIndexTargetKegg_img =
          dataSource["5_snpIndex"]["5.5_snpIndexTargetKegg"].image_list || [];

        let edPlot_img = dataSource["6_ed"]["6.2_edPlot"].image_list || [];
        let edTarget_img = dataSource["6_ed"]["6.3_edTarget"].image_list || [];
        let edTargetGo_img =
          dataSource["6_ed"]["6.4_edTargetGo"].image_list || [];
        let edTargetKegg_img =
          dataSource["6_ed"]["6.5_edTargetKegg"].image_list || [];

        let gpsPlot_img = dataSource["7_gps"]["7.2_gpsPlot"].image_list || [];
        let gpsTarget_img =
          dataSource["7_gps"]["7.3_gpsTarget"].image_list || [];
        let gpsTargetGo_img =
          dataSource["7_gps"]["7.4_gpsTargetGo"].image_list || [];
        let gpsTargetKegg_img =
          dataSource["7_gps"]["7.5_gpsTargetKegg"].image_list || [];

        let mutmapPlot_img =
          dataSource["8_mutmap"]["8.2_mutmapPlot"].image_list || [];
        let mutmapTarget_img =
          dataSource["8_mutmap"]["8.3_mutmapTarget"].image_list || [];
        let mutmapTargetGo_img =
          dataSource["8_mutmap"]["8.4_mutmapTargetGo"].image_list || [];
        let mutmapTargetKegg_img =
          dataSource["8_mutmap"]["8.5_mutmapTargetKegg"].image_list || [];

        let targetGo_img =
          dataSource["9_targetRegion"]["9.2_targetGo"].image_list || [];
        let targetKegg_img =
          dataSource["9_targetRegion"]["9.3_targetKegg"].image_list || [];

        this.setState({
          rawSummary_table: rawSummary.data,
          rawSummary_columns: rawSummary.columns,
          cleanSummary_table: cleanSummary.data,
          cleanSummary_columns: cleanSummary.columns,
          ref_table: ref.data,
          ref_columns: ref.columns,
          mappingStat_table: mappingStat.data,
          mappingStat_columns: mappingStat.columns,
          mappingDepthCov_table: mappingDepthCov.data,
          mappingDepthCov_columns: mappingDepthCov.columns,
          snpStat_table: snpStat.data,
          snpStat_columns: snpStat.columns,
          snpAnnotationStat_table: snpAnnotationStat.data,
          snpAnnotationStat_columns: snpAnnotationStat.columns,
          indelStat_table: indelStat.data,
          indelStat_columns: indelStat.columns,
          indelLengthDistribution_table: indelLengthDistribution.data,
          indelLengthDistribution_columns: indelLengthDistribution.columns,
          indelAnnotationStat_table: indelAnnotationStat.data,
          indelAnnotationStat_columns: indelAnnotationStat.columns,
          snpIndexCalc_table: snpIndexCalc.data,
          snpIndexCalc_columns: snpIndexCalc.columns,
          snpIndexTarget_table: snpIndexTarget.data,
          snpIndexTarget_columns: snpIndexTarget.columns,
          snpIndexTargetGo_table: snpIndexTargetGo.data,
          snpIndexTargetGo_columns: snpIndexTargetGo.columns,
          snpIndexTargetKegg_table: snpIndexTargetKegg.data,
          snpIndexTargetKegg_columns: snpIndexTargetKegg.columns,
          edCalc_table: edCalc.data,
          edCalc_columns: edCalc.columns,
          edTarget_table: edTarget.data,
          edTarget_columns: edTarget.columns,
          edTargetGo_table: edTargetGo.data,
          edTargetGo_columns: edTargetGo.columns,
          edTargetKegg_table: edTargetKegg.data,
          edTargetKegg_columns: edTargetKegg.columns,
          gpsCalc_table: gpsCalc.data,
          gpsCalc_columns: gpsCalc.columns,
          gpsPlot_table: gpsPlot.data,
          gpsPlot_columns: gpsPlot.columns,
          gpsTarget_table: gpsTarget.data,
          gpsTarget_columns: gpsTarget.columns,
          gpsTargetGo_table: gpsTargetGo.data,
          gpsTargetGo_columns: gpsTargetGo.columns,
          gpsTargetKegg_table: gpsTargetKegg.data,
          gpsTargetKegg_columns: gpsTargetKegg.columns,
          mutmapCalc_table: mutmapCalc.data,
          mutmapCalc_columns: mutmapCalc.columns,
          mutmapTarget_table: mutmapTarget.data,
          mutmapTarget_columns: mutmapTarget.columns,
          mutmapTargetGo_table: mutmapTargetGo.data,
          mutmapTargetGo_columns: mutmapTargetGo.columns,
          mutmapTargetKegg_table: mutmapTargetKegg.data,
          mutmapTargetKegg_columns: mutmapTargetKegg.columns,
          targetRegion_table: targetRegion.data,
          targetRegion_columns: targetRegion.columns,
          targetGo_table: targetGo.data,
          targetGo_columns: targetGo.columns,
          targetKegg_table: targetKegg.data,
          targetKegg_columns: targetKegg.columns,
          targetSitePrimer_table: targetSitePrimer.data,
          targetSitePrimer_columns: targetSitePrimer.columns,
          targetSequence_table: targetSequence.data,
          targetSequence_columns: targetSequence.columns,

          perBaseQuality_img: perBaseQuality_img,
          perSeqQuality_img: perSeqQuality_img,
          perBaseSeqContent_img: perBaseSeqContent_img,
          mappingDepthCov_img: mappingDepthCov_img,
          snpStat_img: snpStat_img,
          snpChrDistribution_img: snpChrDistribution_img,
          baseBias_img: baseBias_img,
          mutationType_img: mutationType_img,
          snpAnnotationStat_img: snpAnnotationStat_img,
          indelStat_img: indelStat_img,
          indelLengthDistribution_img: indelLengthDistribution_img,
          indelAnnotationStat_img: indelAnnotationStat_img,
          snpIndexPlot_img: snpIndexPlot_img,
          snpIndexTarget_img: snpIndexTarget_img,
          snpIndexTargetGo_img: snpIndexTargetGo_img,
          snpIndexTargetKegg_img: snpIndexTargetKegg_img,
          edPlot_img: edPlot_img,
          edTarget_img: edTarget_img,
          edTargetGo_img: edTargetGo_img,
          edTargetKegg_img: edTargetKegg_img,
          gpsPlot_img: gpsPlot_img,
          gpsTarget_img: gpsTarget_img,
          gpsTargetGo_img: gpsTargetGo_img,
          gpsTargetKegg_img: gpsTargetKegg_img,
          mutmapPlot_img: mutmapPlot_img,
          mutmapTarget_img: mutmapTarget_img,
          mutmapTargetGo_img: mutmapTargetGo_img,
          mutmapTargetKegg_img: mutmapTargetKegg_img,
          targetGo_img: targetGo_img,
          targetKegg_img: targetKegg_img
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
          <span className="center-text">BSA性状定位分析报告</span>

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
                      <p>待补充</p>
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
                          <div className="table-tips-other">待补充</div>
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
                      <p>待补充</p>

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
                          <div className="table-tips-other">待补充</div>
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
                      <p>待补充</p>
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
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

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
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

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
                          <div className="image-tips image-tip1">待补充 </div>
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
                      <p>待补充</p>
                      {this.state.ref_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">基因组整理表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.ref_columns}
                              dataSource={this.state.ref_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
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
                      <p>待补充</p>

                      {this.state.mappingStat_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">比对结果统计表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.mappingStat_columns}
                              dataSource={this.state.mappingStat_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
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
                      <p>待补充</p>

                      {this.state.mappingDepthCov_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            比对深度和覆盖度结果统计
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.mappingDepthCov_columns}
                              dataSource={this.state.mappingDepthCov_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.mappingDepthCov_img.map(item => {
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
                        {this.state.mappingDepthCov_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>
                      {this.state.snpStat_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">SNP检测及统计表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.snpStat_columns}
                              dataSource={this.state.snpStat_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.snpStat_img.map(item => {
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
                        {this.state.snpStat_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      <div className="image-details">
                        {this.state.snpChrDistribution_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.snpChrDistribution_img.map(item => {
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
                        {this.state.snpChrDistribution_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      <div className="image-details">
                        {this.state.baseBias_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.baseBias_img.map(item => {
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
                        {this.state.baseBias_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      <div className="image-details">
                        {this.state.mutationType_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.mutationType_img.map(item => {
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
                        {this.state.mutationType_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.snpAnnotationStat_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            SNP注释及结果统计表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.snpAnnotationStat_columns}
                              dataSource={this.state.snpAnnotationStat_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.snpAnnotationStat_img.map(item => {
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
                        {this.state.snpAnnotationStat_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>
                      {this.state.indelStat_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">InDel检测及统计</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.indelStat_columns}
                              dataSource={this.state.indelStat_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.indelStat_img.map(item => {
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
                        {this.state.indelStat_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.indelLengthDistribution_table.length !==
                        0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">InDel长度分布表</div>
                          <div className="table-bodys">
                            <Table
                              columns={
                                this.state.indelLengthDistribution_columns
                              }
                              dataSource={
                                this.state.indelLengthDistribution_table
                              }
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.indelLengthDistribution_img.map(item => {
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
                        {this.state.indelLengthDistribution_img.length !==
                          0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.indelAnnotationStat_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            InDel注释及结果统计
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.indelAnnotationStat_columns}
                              dataSource={this.state.indelAnnotationStat_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.indelAnnotationStat_img.map(item => {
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
                        {this.state.indelAnnotationStat_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
                        )}
                      </div>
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
                      <p>待补充</p>
                      {this.state.snpIndexCalc_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">SNPindex计算</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.snpIndexCalc_columns}
                              dataSource={this.state.snpIndexCalc_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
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
                      <p>待补充</p>

                      <div className="image-details">
                        {this.state.snpIndexPlot_img.length === 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.snpIndexPlot_img.map(item => {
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
                        {this.state.snpIndexPlot_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.snpIndexTarget_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">目标性状区域分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.snpIndexTarget_columns}
                              dataSource={this.state.snpIndexTarget_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.snpIndexTarget_img.map(item => {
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
                        {this.state.snpIndexTarget_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.snpIndexTargetGo_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因GO注释表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.snpIndexTargetGo_columns}
                              dataSource={this.state.snpIndexTargetGo_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.snpIndexTargetGo_img.map(item => {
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
                        {this.state.snpIndexTargetGo_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.snpIndexTargetKegg_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因KEGG注释表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.snpIndexTargetKegg_columns}
                              dataSource={this.state.snpIndexTargetKegg_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.snpIndexTargetKegg_img.map(item => {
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
                        {this.state.snpIndexTargetKegg_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.edCalc_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">ED计算表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.edCalc_columns}
                              dataSource={this.state.edCalc_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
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
                      <p>待补充</p>

                      <div className="image-details">
                        {this.state.edPlot_img.length === 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.edPlot_img.map(item => {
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
                        {this.state.edPlot_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.edTarget_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">目标性状区域分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.edTarget_columns}
                              dataSource={this.state.edTarget_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.edTarget_img.map(item => {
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
                        {this.state.edTarget_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.edTargetGo_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因GO注释表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.edTargetGo_columns}
                              dataSource={this.state.edTargetGo_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.edTargetGo_img.map(item => {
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
                        {this.state.edTargetGo_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.edTargetKegg_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因KEGG注释表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.edTargetKegg_columns}
                              dataSource={this.state.edTargetKegg_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.edTargetKegg_img.map(item => {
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
                        {this.state.edTargetKegg_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.gpsCalc_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">GPS计算表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.gpsCalc_columns}
                              dataSource={this.state.gpsCalc_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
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
                      <p>待补充</p>

                      {this.state.gpsPlot_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">GPS分布表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.gpsPlot_columns}
                              dataSource={this.state.gpsPlot_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.gpsPlot_img.map(item => {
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
                        {this.state.gpsPlot_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.gpsTarget_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">目标性状区域分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.gpsTarget_columns}
                              dataSource={this.state.gpsTarget_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.gpsTarget_img.map(item => {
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
                        {this.state.gpsTarget_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
                        )}
                      </div>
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
                      <p>待补充</p>

                      {this.state.gpsTargetGo_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因GO注释表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.gpsTargetGo_columns}
                              dataSource={this.state.gpsTargetGo_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.gpsTargetGo_img.map(item => {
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
                        {this.state.gpsTargetGo_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.gpsTargetKegg_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因KEGG注释表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.gpsTargetKegg_columns}
                              dataSource={this.state.gpsTargetKegg_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.gpsTargetKegg_img.map(item => {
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
                        {this.state.gpsTargetKegg_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.mutmapCalc_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">MutMap计算表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.mutmapCalc_columns}
                              dataSource={this.state.mutmapCalc_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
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
                      <p>待补充</p>

                      <div className="image-details">
                        <div className="analysis-result">
                          <span></span>
                          分析结果:
                        </div>
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.mutmapPlot_img.map(item => {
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
                        {this.state.mutmapPlot_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.mutmapTarget_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">目标性状区域分析表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.mutmapTarget_columns}
                              dataSource={this.state.mutmapTarget_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.mutmapTarget_img.map(item => {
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
                        {this.state.mutmapTarget_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.mutmapTargetGo_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因GO注释表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.mutmapTargetGo_columns}
                              dataSource={this.state.mutmapTargetGo_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.mutmapTargetGo_img.map(item => {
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
                        {this.state.mutmapTargetGo_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.mutmapTargetKegg_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因KEGG注释表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.mutmapTargetKegg_columns}
                              dataSource={this.state.mutmapTargetKegg_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}

                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.mutmapTargetKegg_img.map(item => {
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
                        {this.state.mutmapTargetKegg_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>
                      {this.state.targetRegion_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">自定义候选区域表</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.targetRegion_columns}
                              dataSource={this.state.targetRegion_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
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
                      <p>待补充</p>
                      {this.state.targetGo_table.length !== 0 && (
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
                              columns={this.state.targetGo_columns}
                              dataSource={this.state.targetGo_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.targetGo_img.map(item => {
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
                        {this.state.targetGo_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.targetKegg_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            自定义候选区域KEGG注释表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.targetKegg_columns}
                              dataSource={this.state.targetKegg_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
                      <div className="image-details">
                        <div className="image-tips"></div>
                        <div className="image-title"></div>
                        {this.state.targetKegg_img.map(item => {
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
                        {this.state.targetKegg_img.length !== 0 && (
                          <div className="image-tips image-tip1">待补充</div>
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
                      <p>待补充</p>

                      {this.state.targetSitePrimer_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            自定义候选区域引物设计表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.targetSitePrimer_columns}
                              dataSource={this.state.targetSitePrimer_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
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
                      <p>待补充</p>

                      {this.state.targetSequence_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            自定义候选区域序列提取表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.targetSequence_columns}
                              dataSource={this.state.targetSequence_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">待补充</div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="details-contents" id="page-break">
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
