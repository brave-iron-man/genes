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
  bsa_software_columns,
  bsa_software_data,
  commonTerm_data,
  commonTerm_columns,
  bsaReferenceList,
  analysis_data,
  analysis_columns
} from "../analysisProcess/printPreviewData";
import "../../style/printPreview";
import api from "../../fetch/bsaAnalysisApi";
const apiType = {
  tec_bsaAnalysis: api.bsa_inner,
  bsaAnalysis: api.project_info,
  com_bsaAnalysis: api.share_project
};

const snp_data = [
  { orderId: 1, sort: "保留两个亲本基因型纯合且不一致的SNP位点" },
  { orderId: 2, sort: "去除亲本深度低于5x的位点" },
  { orderId: 3, sort: "去除子代混池深度低于5x的位点" }
];

const appendixPage_one = require("../../image/appendixPage-one.png");
const appendixPage_three = require("../../image/appendixPage-three.png");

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
      targetSequence_data: [],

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
            nodes.id === "analysis_process" ||
            nodes.id === "project_detail_database" ||
            nodes.id == "project_detail_other"
          ) {
            const project_detail = document.querySelector(".project_detail"),
              analysis_process = document.querySelector(".analysis_process"),
              project_detail_database = document.querySelector(
                ".project_detail_database"
              ),
              project_detail_other = document.querySelector(
                ".project_detail_other"
              );
            if (nodes.id === "project_detail") {
              project_detail.style.cssText = "color:rgba(29,106,242,1)";
              analysis_process.style.cssText = "color:rgba(0,0,0,0.6)";
              project_detail_database.style.cssText = "color:rgba(0,0,0,0.6)";
              project_detail_other.style.cssText = "color:rgba(0,0,0,0.6)";
            } else if (nodes.id == "analysis_process") {
              project_detail.style.cssText = "color:rgba(0,0,0,0.6)";
              analysis_process.style.cssText = "color:rgba(29,106,242,1)";
              project_detail_database.style.cssText = "color:rgba(0,0,0,0.6)";
              project_detail_other.style.cssText = "color:rgba(0,0,0,0.6)";
            } else if (nodes.id == "project_detail_database") {
              project_detail.style.cssText = "color:rgba(0,0,0,0.6)";
              analysis_process.style.cssText = "color:rgba(0,0,0,0.6)";
              project_detail_database.style.cssText =
                "color:rgba(29,106,242,1)";
              project_detail_other.style.cssText = "color:rgba(0,0,0,0.6)";
            } else {
              project_detail.style.cssText = "color:rgba(0,0,0,0.6)";
              analysis_process.style.cssText = "color:rgba(0,0,0,0.6)";
              project_detail_database.style.cssText = "color:rgba(0,0,0,0.6)";
              project_detail_other.style.cssText = "color:rgba(29,106,242,1)";
            }
            for (let j = 0; j < titleDataBsa.length; j++) {
              for (let n = 0; n < titleDataBsa[j].children.length; n++) {
                titleDataBsa[j].children[n]["color"] = "rgba(0,0,0,0.6)";
              }
            }
            if (
              analysis_process.getBoundingClientRect().top - 94 <= 40 ||
              project_detail.getBoundingClientRect().top - 94 <= 40 ||
              project_detail_database.getBoundingClientRect().top - 94 <= 40 ||
              project_detail_other.getBoundingClientRect().top - 94 <= 40
            ) {
              analysis_process.scrollIntoView({
                block: "center"
              });
            }
          } else {
            const project_detail = document.querySelector(".project_detail"),
              analysis_process = document.querySelector(".analysis_process"),
              project_detail_database = document.querySelector(
                ".project_detail_database"
              ),
              project_detail_other = document.querySelector(
                ".project_detail_other"
              ),
              height =
                document.querySelector(".right-contents").offsetHeight - 50;

            project_detail.style.cssText = "color:rgba(0,0,0,0.6)";
            analysis_process.style.cssText = "color:rgba(0,0,0,0.6)";
            project_detail_database.style.cssText = "color:rgba(0,0,0,0.6)";
            project_detail_other.style.cssText = "color:rgba(0,0,0,0.6)";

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
          targetSequence_data:
            dataSource["9_targetRegion"]["9.5_targetSequence"].table_data,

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
                    1.1 项目信息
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
                    id="project_detail_other"
                  >
                    1.2 分析项目及基本要求
                  </h3>
                  <div className="details-contents-body">
                    <Table
                      columns={analysis_columns}
                      dataSource={analysis_data}
                      bordered
                      pagination={false}
                    />
                    <p style={{ marginTop: "10px" }}>
                      备注：A类为标准分析，B类为个性化分析。
                    </p>
                    <p>B类个性化分析需额外收取费用。</p>
                  </div>
                </div>

                <div className="details-contents">
                  <h3
                    className="details-contents-title details-contents-body-title"
                    id="project_detail_database"
                  >
                    1.3 实验建库流程
                  </h3>
                  <div className="details-contents-body">
                    <p style={{ fontWeight: 600, fontSize: 16 }}>概述</p>
                    <p style={{ textIndent: "2em" }}>
                      从DNA提取到上机测序，需要严谨、可靠的样本检测、质控流程，在每一环节都对样本质量严格控制，才能确保测序数据的真实可信。
                    </p>
                    <div className="image-container">
                      <img
                        src={require("../../image/database_bsa_process.png")}
                        alt=""
                      />
                      <p style={{ marginTop: "10px" }}>实验建库流程图</p>
                    </div>
                    <p
                      style={{
                        fontWeight: 600,
                        fontSize: 16,
                        marginTop: "10px"
                      }}
                    >
                      基因组总DNA提取
                    </p>
                    <p style={{ textIndent: "2em" }}>
                      对于各种不同来源的基因组样本，根据过往项目经验，选用最合适的基因组总DNA提取方法，并通过0.8%琼脂糖凝胶电泳检测DNA提取质量，同时采用紫外分光光度计对DNA进行定量。
                    </p>
                    <p
                      style={{
                        fontWeight: 600,
                        fontSize: 16,
                        marginTop: "10px"
                      }}
                    >
                      测序文库制备
                    </p>
                    <p style={{ textIndent: "2em" }}>
                      以Illumina NovaSeq测序为例，采用Illumina公司的TruSeq DNA PCR-free prep kit试剂的标准建库流程制备测序文库。
                    </p>
                    <p style={{ textIndent: "2em" }}>
                      1) 首先对提取的DNA采用超声随机打断，进行序列末端修复，通过试剂盒中的End Repair Mix2切除DNA序列5’端的突出碱基，同时添加一个磷酸基团、补齐3’端的缺失碱基；
                    </p>
                    <p style={{ textIndent: "2em" }}>
                      2) 在DNA序列的3’端添加A碱基以防止DNA片段自连，同时保证目标序列能与测序接头相连（测序接头3’端有一个突出的T碱基）；
                    </p>
                    <p style={{ textIndent: "2em" }}>
                      3) 在序列5’端添加含有文库特异性标签（即Index序列）的测序接头，使DNA分子能被固定在Flow Cell上；
                    </p>
                    <p style={{ textIndent: "2em" }}>
                      4) 采用BECKMAN AMPure XP Beads，通过磁珠筛选去除接头自连片段，纯化添加接头后的文库体系；
                    </p>
                    <p style={{ textIndent: "2em" }}>
                      5) 对上述连上接头的DNA片段进行PCR扩增，从而富集测序文库模板，并采用BECKMAN AMPure XP Beads再次纯化文库富集产物；
                    </p>
                    <p style={{ textIndent: "2em" }}>
                      6) 通过2%琼脂糖凝胶电泳，对文库做最终的片段选择与纯化。文库插入片段在~450bp。
                    </p>
                    <p
                      style={{
                        fontWeight: 600,
                        fontSize: 16,
                        marginTop: "10px"
                      }}
                    >
                      上机进行高通量测序
                    </p>
                    <p style={{ textIndent: "2em" }}>
                      1) 上机测序前，需要先对文库在Agilent
                      Bioanalyzer上进行质检，采用Agilent High Sensitivity DNA
                      Kit。合格的文库有且只有单一的峰，且无接头二聚体。
                    </p>
                    <p style={{ textIndent: "2em" }}>
                      2) 之后，采用Quant-iT PicoGreen dsDNA Assay Kit在Promega
                      QuantiFluor荧光定量系统上对文库进行定量，合格的文库浓度应在2nM以上。
                    </p>
                    <p style={{ textIndent: "2em" }}>
                      3)
                      将合格的各上机测序文库（Index序列不可重复）梯度稀释后，根据所需测序量按相应比例混合，并经NaOH变性为单链进行上机测序；
                    </p>
                    <p style={{ textIndent: "2em" }}>
                      4) 使用NovaSeq测序仪进行2×150bp的双端测序。
                    </p>
                  </div>
                </div>
                <div className="details-contents">
                  <h3
                    className="details-contents-title details-contents-body-title"
                    id="analysis_process"
                  >
                    1.4 分析流程
                  </h3>
                  <div className="details-contents-body">
                    <p>
                      首先对高通量测序的原始下机数据根据序列质量进行初步评估与过滤，获得高质量数据。将高质量数据比对到参考基因组，统计比对信息。鉴定变异位点，统计变异的信息，绘制具备论文发表水准的变异位点分布图，全方位、客观地呈现以上分析结果。对变异的信息做注释，并以图表的形式展示相应的注释结果。定位控制性状的候选区间，对候选位点做注释，对相应的候选基因做GO、KEGG注释。并在候选区间内开发分子标记，设计引物。
                    </p>

                    <div className="image-container">
                      <img
                        src={require("../../image/bsaPrint_img.png")}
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
                        样品经过上机测序，得到图像文件，由测序平台自带软件进行转化，生成 FASTQ 的原始数据（Raw
                        Data），即下机原始数据。我们对每个样品的下机数据（Raw
                        Data）分别进行统计，包括样品名、 GC含量 、模糊碱基所占百分比、以及
                        Q20(%) 和 Q30(%) 。
                      </p>
                      {this.state.rawSummary_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            样品原始下机数据统计表
                          </div>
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
                            Sample：样品名； Reads_Num.：Reads总数；
                            Total_Bases(bp)： 碱基总数；
                            N(%)：模糊碱基所占百分比； GC (%)：GC含量；
                            Q20(%)：碱基识别准确率在99%以上的碱基所占百分比；
                            Q30(%)：碱基识别准确率在99.9%以上的碱基所占百分比。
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
                        测序数据包含一些带接头 、低质量的
                        Reads，这些序列会对后续的信息分析造成很大的干扰，因此需要对测序数据进行进一步过滤。采用FastQC（[
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://www.bioinformatics.babraham.ac.uk/projects/fastqc"
                        >
                          http://www.bioinformatics.babraham.ac.uk/projects/fastqc
                        </a>
                        ]）对数据进行质量控制。
                      </p>

                      {this.state.cleanSummary_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">高质量数据统计表</div>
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
                            Sample：样品名； HQ_Reads：高质量序列read数；
                            HQ_Reads (%)：高质量序列 reads 占测序 reads
                            的百分比； HQ_Data (bp)：高质量碱基数； HQ_ Data
                            (%)： 高质量碱基数占测序总碱基数的百分比。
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
                        对于 基因组测序 技术，测序错误率分布具有如下特点：
                      </p>
                      <p>
                        测序错误率会随着测序序列的长度增加而升高，这是由测序过程中化学试剂的消耗导致的，是
                        Illumina 高通量测序平台都具有的特征；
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
                            横坐标是reads碱基位置（5’-&gt;3’），纵坐标是所有reads在该位点碱基Q值统计。红线代表中位数，蓝线代表平均数，黄线代表25%-75%区间，触须是10%-90%区间。一般而言，reads的5’端和3’端的碱基质量较低，中间部分的碱基质量较高。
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
                        测序错误率是由每个碱基的测序 Phred 值（Phred score, Qphred）通过公式一转化得到的。主要用来评价测序数据的预期出现测序错误的概率。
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
                            横坐标表示碱基所在的Reads的位置，纵坐标
                            为reads该位置上的平均错误率百分比。虚线左边为双端测序序列的R1端测序
                            Reads的错 误率分布情况，虚线右边为R2端测序reads
                            的错误率分布情况。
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
                        碱基含量（Base content）分布主要用于检测测序数据是否存在AT、GC分离现象。理论上每个测序循环中的GC含量相等、AT含量相等，且在整个测序过程基本稳定不变，呈水平线。但在现有的高通量测序技术中，对基于Illumina测序平台的基因组测序中，基因组片段化过程中前几个位置的核苷酸组成表现出一定的偏好性，而这种偏好性与测序的物种和实验室环境无关，但会影响基因组测序的均一化程度。除此之外，其余位置四种碱基的出现频率应该是接近的。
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
                            横坐标是reads中碱基位置（5’-&gt;3’），纵坐标是该位点某碱基所占的比例统计。对基于Illumina测序平台的基因组测序中，基因组片段化过程中前几个位置的核苷酸组成表现出一定的偏好性，而这种偏好性与测序的物种和实验室环境无关，但会影响基因组测序的均一化程度。除此之外，其余位置四种碱基的出现频率应该是接近的。因此，好的建库和测序样品的四条线应该平行且接近，前1-15碱基出现杂乱交织属于正常现象。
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
                      参考基因组整理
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
                        根据项目提供的参考基因组信息对其进行统计，具体的统计结果见下表：
                      </p>
                      {this.state.ref_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            参考基因组基本信息统计表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.ref_columns}
                              dataSource={this.state.ref_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Min Sequence Length：基因组中最短序列长度； Man
                            Sequence Length：基因组中最长序列长度； Total
                            Sequence number：总序列数量； N20
                            ：将所有序列按照长度从长到短排列，将序列长度按照该顺序依次相加，当相加的长度达到序列总长度的
                            20% 时，最后一条序列的长度； N20
                            Number：N20的序列数量；
                            N50：将所有序列按照长度从长到短排列，将序列长度按照该顺序依次相加，当相加的长度达到序列总长度的
                            50% 时，最后一条序列的长度； N50
                            Number：N50的序列数量；
                            N90：将所有序列按照长度从长到短排列，将序列长度按照该顺序依次相加，当相加的长度达到序列总长度的
                            90% 时，最后一条序列的长度。 N90
                            Number：N90的序列数量； N number：不确定碱基数量； N
                            rate：不确定碱基数量占拼接序列长度的比例； Total
                            sequence length (bp)：基因组长度； GC
                            content：GC含量； Sequences greater than
                            1kb：序列长度大于1 kb以上的序列数量；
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
                        采用bwa（0.7.12-r1039）(Li,H.,and R. Durbin等，2009)
                        mem程序将经过过滤后得到的高质量数据比对到参考基因组上，比对的参数均按照bwamem的默认参数。采用picard
                        1.107软件
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="http://www.psc.edu/index.php/user-resources/software/picard"
                        >
                          http://www.psc.edu/index.php/user-resources/software/picard
                        </a>
                        对sam文件进行排序并转换为bam文件，采用“FixMateInformation”命令确保所有的Paired-end
                        reads信息之间的一致性。测序数据的生成过程涉及到文库的扩增和簇的形成，这两个步骤容易产生一些
                        Duplicates（即PCR Duplicates和Optical
                        Duplicates），这些Duplicates不能作为变异检测的证据。采用Picard软件包中的
                        “MarkDuplicates”去除Duplicates，即如果多个Paired
                        Reads比对后具有相同的染色体坐标，则仅保留分值最高的Paired
                        Reads。InDel附近的reads最容易出现Mapping错误，为了尽量减少由于Mapping错误导致的SNP，需要InDel附近的reads重新进行比对，以提高SNP
                        Calling
                        的准确性，采用GATK程序中的IndelRealigner命令对所有InDel附近的reads进行重新比对，以提高SNP预测的准确率。
                      </p>

                      {this.state.mappingStat_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            样品与参考基因组比对结果统计表
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.mappingStat_columns}
                              dataSource={this.state.mappingStat_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Sample：样本名； Total_reads：总 reads 数量；
                            Mapped_reads：比对至参考基因组上的reads数量（包括单端比对和双端比对）；
                            Mapping_rate：比对率，比对至参考基因组上的reads数量占总
                            reads 数量的百分比。
                          </div>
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
                      <p>
                        重测序获得的reads需要定位到参考基因组上，才能进行后续变异检测。通过比对定位Clean
                        Reads在参考基因组上的位置，统计各样品的测序深度、基因组覆盖度等信息。
                      </p>

                      {this.state.mappingDepthCov_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            样品比对测序深度和覆盖度结果统计表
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
                          <div className="table-tips-other">
                            Sample：样品编号；
                            Average_sequencing_depth：平均测序深度，即比对至参考基因组的碱基总数除以基因组大小；
                            Coverage：参考基因组中至少被 1
                            条序列覆盖的位点占基因的百分比；
                            Coverage_at_least_4：参考基因组中至少被 4
                            条序列覆盖的位点占基因的百分比；
                            Coverage_at_least_10X：参考基因组中至少被10条序列覆盖的位点占基因的百分比；
                            Coverage_at_least_20X：参考基因组中至少被20条序列覆盖的位点占基因的百分比。
                          </div>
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
                          <div className="image-tips image-tip1">
                            测序深度分布图：为样品的测序深度分布图，横坐标代表测序深度，纵坐标代表在该测序深度下的碱基占所有碱基的比例；
                            测序覆盖度分布图：累计为在不同测序深度的累积碱基比例，横坐标代表测序深度，纵坐标代表超过该测序深度的碱基占所有碱基的比例。如测序深度为
                            1，纵坐标为 95，则代表 95% 的碱基其测序深度大于 1
                            ×；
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
                        SNP(单核苷酸多态性)主要是指在基因组水平上由单个核苷酸的变异所引起的DNA序列多态性，包括单个碱基的转换、颠换等。采用GATK软件（Zhu
                        P Fau He等，2015）来进行SNP的检测，具体操作步骤如下：
                      </p>
                      <p>
                        (1) InDel附近的alignments
                        通常不可靠，需要利用已知的InDel信息进行
                        realignment。分两步：第一步利用GATK
                        软件包中的RealignerTargetCreator命令，输出一个包含所有可能的InDels的文件；第二步利用IndelRealigner命令对所有InDels附近的reads
                        进行重新比对，以提高SNP预测的准确率。
                      </p>
                      <p>
                        (2)
                        采用UnifiedGenotyper程序获得样品的SNP位点，stand_call_conf设置为30，stand_emit_conf设置为10；
                      </p>
                      <p>
                        为了保证 SNP
                        位点的可靠性，进一步对获得的SNP位点进行过滤，过滤标准如下：
                      </p>
                      <p>(1) Fisher test of strand bias (FS) ≤ 60；</p>
                      <p>(2) HaplotypeScore≤ 13.0；</p>
                      <p>(3) Mapping Quality (MQ)≥ 40；</p>
                      <p>(4) Quality Depth(QD) ≥ 2；</p>
                      <p>(5) ReadPosRankSum≥ -8.0；</p>
                      <p>(6) MQRankSum&gt; -12.5；</p>
                      <p>(7) alternative allele called in ≥ 4 reads。</p>
                      <p>(8) 去除存在缺失的位点。</p>
                      <p>
                        为了定位目标性状，每组性状相关样本一起call
                        群体SNP，经过上面条件的过滤对最终得到群体SNP在每个样本中的数目。
                      </p>
                      {this.state.snpStat_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            群体SNP中每个样品的基因型统计结果
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.snpStat_columns}
                              dataSource={this.state.snpStat_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Sample：样品名称；
                            HOM_REF：与参考基因组一致的纯合基因型数目；
                            HET：杂合基因型数目；
                            HOM_ALT：与参考基因组不一致的纯合基因型数量。
                          </div>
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
                          <div className="image-tips image-tip1">
                            纵坐标为SNP个数统计，横坐标分别为HOM_REF：与参考基因组一致的纯合基因型数目；HET：杂合基因型数目；HOM_ALT：与参考基因组不一致的纯合基因型数量。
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
                        根据SNP检测及统计得到的SNP，以滑窗方式进行绘制每条染色体上SNP的分布图。
                      </p>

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
                          <div className="image-tips image-tip1">
                            横坐标为每条染色体上的碱基位置，纵坐标为染色体编号。颜色的变化代表在一定窗口内SNP的个数。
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
                      SNP突变碱基偏好性分析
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
                        为更加深入的研究突变的特征，根据突变前后碱基的类型可以看出不同类型的
                        SNP突变位点前后不同碱基的偏好性。
                      </p>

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
                          <div className="image-tips image-tip1">
                            横坐标为突变位点前后的碱基位置，0为SNP突变位点的位置，负数代表突变位点向后数1-5个碱基，正数代表突变位点向前数1-5碱基，纵坐标为不同位置的碱基对应的数量。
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
                      SNP突变频谱分析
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
                        基因组SNP
                        突变可以分成6类。以T:A&gt;C:G为例，此种类型SNP突变包括T&gt;C和A&gt;G。由于测序数据既可比对到参考基因组的正链，也可比对到参考基因组的负链，当T&gt;C类型突变出现在参考基因组正链上，A&gt;G类型突变即在参考基因组负链的相同位置，所以将T&gt;C和A&gt;G划分成一类。
                      </p>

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
                          <div className="image-tips image-tip1">
                            红色表示杂合突变位点个数，蓝色表示纯合突变位点个数。其中Ts表示转换（嘌呤-嘌呤；嘧啶-嘧啶的突变）的SNP数量比例；Tv表示颠换（嘌呤-嘧啶；嘧啶-嘌呤的突变）的SNP数量比例。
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
                        采用ANNOVAR（Wang K, Li
                        M等，2010）软件结合本项目的参考基因组注释信息对变异位点进行注释，ANNOVAR会根据基因组的基因和功能区域的分布进行分析，对每个SNP所在的位置和功能进行统计，并对每个变异类型的功能进行统计。
                      </p>

                      {this.state.snpAnnotationStat_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            群体SNP的注释结果统计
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
                          <div className="table-tips-other">
                            Type：类型； Exonic total：所有外显子区域；
                            Synonymous SNV：同义突变的SNP； Nonsynonymous
                            SNV：非同义突变的SNP；
                            Stopgain：导致获得终止密码子的SNP；
                            Stoploss：导致丢失终止密码子的SNP；
                            Unknown：未知功能的位点； Splicing：splicing
                            junction 2 bp 的区域； ncRNA
                            total：所有非编码RNA区域；
                            ncRNA_exonic：非编码RNA外显子区域； ncRNA_
                            splicing：非编码RNA splicing junction 2 bp 的区域；
                            ncRNA_ exonic;splicing：非编码RNA外显子上splicing
                            junction 2 bp 的区域；
                            ncRNA_intronic：非编码RNA内含子区域；
                            Intronic：内含子区域； Intergenic：基因间区域； UTR
                            3’：3’ UTR 区域； UTR 5’：5’ UTR 区域； UTR 5’;UTR
                            3’：上一个基因的5’ UTR 下一个基因的3’ UTR 区域；
                            Upstream： 转录起始位点上游 1 kb 的区域；
                            Downstream：转录终止位点下游 1 kb 的区域；
                            Upstream;Downstream：转录起始位点上游和下游的区域
                            Number：相应的SNP个数；
                            Percentage：不同类型的SNP占所有SNP的百分比；
                          </div>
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
                          <div className="image-tips image-tip1">
                            饼图中不同颜色表示SNP注释中不同注释及其占比，可分为全基因组和外显子区域分别统计。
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
                        InDel是小型的Insertion和Deletion的总称。我们采用GenomeAnalysisTK
                        v3.8软件包中的UnifiedGenotyper程序获得样品所有突变位点，stand_call_conf设置为30，stand_emit_conf设置为10，再利用SelectVariants命令来提取
                        InDel 突变信息。
                      </p>
                      <p>
                        为了保证InDel 结果的可靠性，进一步对 InDel
                        位点进行过滤，过滤标准如下：
                      </p>
                      <p>(1) Fisher Test of Strand Bias(FS)≤200；</p>
                      <p>(2) Read depth（DP）&gt;4;</p>
                      <p>(3) Quality Depth (QD)≥2；</p>
                      <p>(4) ReadPosRankSum ≥ -20；</p>
                      <p>(5) 去除有缺失的位点。</p>
                      <p>
                        为了定位目标性状，每组性状相关样本一起call
                        群体INDEL，经过上面条件的过滤对最终得到群体INDEL在每个样本中的数目，并进行INDEL的长度的分布分析。
                      </p>
                      {this.state.indelStat_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            群体 InDel 中每个样品的基因型统计结果
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.indelStat_columns}
                              dataSource={this.state.indelStat_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Sample：样品名称；
                            HOM_REF：与参考基因组一致的纯合基因型数目； HET：
                            杂合基因型数目；
                            HOM_ALT：与参考基因组不一致的纯合基因型数量。
                          </div>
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
                          <div className="image-tips image-tip1">
                            纵坐标为InDel个数统计，横坐标分别为HOM_REF：与参考基因组一致的纯合基因型数目；HET：杂合基因型数目；HOM_ALT：与参考基因组不一致的纯合基因型数量。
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
                        对上述InDel检测与统计得到的InDel进行统计，得到INDEL的长度分布分析。
                      </p>

                      {this.state.indelLengthDistribution_table.length !==
                        0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            群体 InDel 的长度统计结果
                          </div>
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
                          <div className="table-tips-other">
                            Type：InDel类型，Insertion表示插入；Deletion表示缺失；
                            Length：Indel的长度； Count：对应长度的Indel个数；
                            Percent：对应对应长度的Indel个数占总Indel的比例。
                          </div>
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
                          <div className="image-tips image-tip1">
                            横坐标为InDel的长度分布（正值表示Insertion的长度，负值表示Deletion的长度），纵坐标为长度对应的InDel的数量。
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
                        采用 ANNOVAR（Wang K, Li
                        M等，2010）软件结合本项目的参考基因组注释信息，对检测到的InDel进行注释和统计。
                      </p>

                      {this.state.indelAnnotationStat_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            群体 InDel 的注释结果统计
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
                          <div className="table-tips-other">
                            Type：类型； Exonic total：外显子区域；
                            Frameshift deletion：移码缺失导致蛋白编码基因的读框改变，长度为3的非整数倍；
                            Frameshift insertion：移码插入导致蛋白编码基因的读框改变，长度为 3 的非整数倍；
                            Nonframeshift deletion：非移码缺失，不改变蛋白编码基因的读框，长度为 3 的整数倍；
                            Nonframeshift insertion：非移码插入，不改变蛋白编码基因的读框，长度为 3 的整数倍；
                            Nonframeshift substitution：非移码突变；
                            Stopgain：导致获得终止密码子的InDel；
                            Stoploss：导致丢失终止密码子的InDel；
                            Unknown：未知功能的位点；
                            Splicing：splicing junction 2 bp 的区域； ncRNA
                            total：所有非编码RNA区域；
                            ncRNA_exonic：非编码RNA外显子区域； ncRNA_
                            exonic;splicing：非编码RNA外显子上splicing junction
                            2 bp 的区域； ncRNA_ splicing：非编码RNA splicing
                            junction 2 bp 的区域；
                            ncRNA_intronic：非编码RNA内含子区域；
                            ncRNA_UTR 5’：非编码RNA的5’ UTR 区域；
                            Intronic：内含子区域； Intergenic：基因间区域；
                            UTR 5’：5’ UTR 区域； UTR 5’：3’ UTR 区域；
                            UTR 5’;UTR 5’：上一个基因的5’ UTR 下一个基因的3’ UTR
                            区域； Upstream：转录起始位点上游 1 kb 的区域；
                            Downstream：转录终止位点下游 1 kb 的区域；
                            Upstream;Downstream：转录起始位点上游和下游的区域。
                            Total：注释的InDel总数； Number：相应的InDel个数；
                            Percentage：不同类型的InDel占所有InDel的百分比；
                          </div>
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
                          <div className="image-tips image-tip1">
                            饼图中不同颜色表示InDel注释中不同注释及其占比，可分为全基因组和外显子区域分别统计。
                          </div>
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
                      <p>
                        SNP-index 的概念最早由日本学者Takag 等人于 2013
                        年提出，主要用于筛选与性状基因相关联的候选区域。SNP-index
                        计算原理见图9，基本过程描述：
                      </p>
                      <p style={{ textAlign: "center" }}>
                        <img
                          src={require("../../image/snpIndexIntroduce_img.png")}
                          style={{ width: "50%" }}
                        />
                      </p>
                      <p>
                        (1) 群体构建：具有显著表型差异的亲本 A 和
                        B进行杂交，产生 F1 代，F1 代个体进行自交，产生 F2
                        代个体；
                      </p>
                      <p>
                        (2) 测序：分别对亲本 A、亲本 B 进行测序；取 F2
                        代个体具有极端表型的个体分别抽提总
                        DNA，等量混合，分别对这两个子代池进行测序；
                      </p>
                      <p>
                        (3) 基因型分析：将亲本 A、亲本
                        B、子代混池1和子代混池2比对至参考基因组上，筛选 SNP
                        多态性标记；
                      </p>
                      <p>
                        (4) SNP-index
                        计算：假设子代混池1在某一个位点上测序深度为
                        50，其中，与亲本 A 完全相同的碱基测序深度为 30，与亲本 B
                        完全相同的碱基测序深度为 20，则子代池1的 SNP-index
                        为0.6。分别计算每一个多态性位点的 SNP-index。
                      </p>
                      <p>
                        针对这个项目，每组性状相关样本一起call
                        群体SNP，在进行SNP-index计算之前需要对群体SNP做进一步的过滤，过滤步骤如下：
                      </p>
                      <div>
                        <Table
                          columns={[
                            {
                              title: "序号",
                              dataIndex: "orderId"
                            },
                            {
                              title: "过滤条件",
                              dataIndex: "sort"
                            }
                          ]}
                          dataSource={snp_data}
                          bordered
                          pagination={false}
                          rowKey={(record, index) => `tableKey${index}`}
                        />
                      </div>
                      <p>
                        按照上面表中列举出的标准过滤最终得到SNP-index结果见SNP.index.xls。
                      </p>
                      {this.state.snpIndexCalc_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            各混池SNP index值计算结果
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.snpIndexCalc_columns}
                              dataSource={this.state.snpIndexCalc_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Chr：SNP位点所在染色体上的编号；
                            Pos：SNP位点所在染色体上的物理位置（bp）；
                            F2DP：F2样本在该SNP位点上的总测序深度；
                            F2index：F2样本在该位点与野生亲本不一样的等位基因频率。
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
                        为直观反映子代SNP-index在染色体上的分布情况，对SNP-index在染色体上的分布进行作图。图中的红色折线即为以窗口形式展现的SNP-index分布，滑窗分析每个窗口中的SNP-index。计算两个子代混池的
                        SNP-index 的差值，即得到 △(SNP-index) =
                        SNP-index(极端性状 A) – SNP-index（极端性状
                        B）。进行10000次置换检验，选取95%（绿色）、99%（橙色）置信水平作为筛选的阈值，图中的红色折线即为以窗口形式展现的△(SNP-index)分布，置信水平99%以上的窗口作为候选区间。
                      </p>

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
                          <div className="image-tips image-tip1">
                            横坐标为各条染色体的名称及其长度，图中的纵坐标代表SNP-index值，点即为每一个SNP对应的SNP-index值，红线为一定窗口中SNP-index的均值，橙色线为99%置信线，绿色线为95%置信线。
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
                        在进行测序前，由于对所有混池样本的性状进行选择，选取极端性状的混池进行测序，即SNP-index
                        值越大，则该位点的SNP
                        与目标性状的连锁强度越高，与目标性状的关联度越高；反之，则该位点的SNP
                        与目标性状的连锁强度越低，与目标性状的关联度越低。
                      </p>
                      <p>
                        选取超过95百分位数阈值线的区域作为性状相关的候选区域，将这个范围内满足上面筛选条件的SNP挑选出来得到Target.snp.vcf，对这些SNP位点做注释，最终的结果文件见candidate_Region.txt。
                      </p>

                      {this.state.snpIndexTarget_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            性状定位目标区域结果
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.snpIndexTarget_columns}
                              dataSource={this.state.snpIndexTarget_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Chr：染色体编号；Start：起始碱基在染色体上的位置；End：终止碱基在染色体上的位置；Length（bp）：区间长度。
                          </div>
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
                          <div className="image-tips image-tip1">
                            圈图从外到内依次为：Ⅰ：染色体； Ⅱ：delta_index分布（绿色：95%置信线，黄色：99%置信线）； Ⅲ：蓝色线为野生混池的SNP-index分布；Ⅳ：绿色线为突变混池的SNP-index分布。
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
                      目标区域GO富集分析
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
                        编号可用于对应到 GO Term，即功能类别或者细胞定位。
                      </p>
                      <p>
                        GO 的基本单元是 Term，每个 Term 有一个唯一的标示符（由
                        “GO:” 加上7个数字组成，例如 GO:0072669）；每类 Ontology
                        的 Term 通过它们之间的联系( is_a, part_of,
                        regulate)构成一个有向无环的拓扑结构。GOSlim是缩减版的 GO
                        术语，它提供了 GO 注释的概述性结果。
                      </p>
                      <p>
                        我们使用topGO进行GO富集分析，分析时利用GO term
                        注释的候选区域基因对每个term
                        的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;
                        0.05），找出与整个基因组背景相比，候选区域基因显著富集的GO
                        term ，从而确定基因行使的主要生物学功能。
                      </p>

                      {this.state.snpIndexTargetGo_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因GO富集分析结果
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
                          <div className="table-tips-other">
                            GO.ID：GO编号；Catergory：GO Term所处的分类；,
                            Term：GO条目；
                            Target：候选区域内富集到该GO条目的基因数；
                            Total：富集到该GO条目的总基因数；
                            Pvalue：富集显著性P值； adjustPvalue：P值校正值；
                            Gene：候选区域富集到该条目的基因ID。
                          </div>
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
                          <div className="image-tips image-tip1">
                            柱状图：纵坐标为GO Term，横坐标为GO
                            Term富集的-log10（p-value）；因子图：横坐标为rich
                            factor（候选区域注释到GO Term的基因个数/注释到该GO
                            Term的总基因数），纵坐标为GO
                            Term，图中点的大小表示相应term中注释到的基因数目，颜色的深浅表示显著性水平高低；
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
                      目标区域KEGG富集分析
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
                        Ortholog）注释，即将分子网络的相关信息进行跨物种注释；（2）KEGG
                        Pathway
                        注释，即代谢通路注释，获得物种内分子间相互作用和反应的网络。
                      </p>
                      <p>
                        我们使用clusterprofiler进行KEGG富集分析，分析时利用KEGG
                        pathway
                        注释的候选区域基因对每个pathway的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;
                        0.05），找出与整个基因组背景相比，候选区域基因显著富集的KEGG
                        pathway ，从而确定基因行使的主要生物学功能。
                      </p>

                      {this.state.snpIndexTargetKegg_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因KEGG富集分析结果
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
                          <div className="table-tips-other">
                            PathwayID：KEGG Pathway编号 Pathway：Pathway描述；
                            level1/level2：Pathway在level1或level2水平的分类；
                            Target：候选区域内富集到该GO条目的基因数；
                            Total：富集到该Pathway条目的总基因数；
                            Pvalue：富集显著性P值； adjustPvalue：P值校正值；
                            Gene：候选区域富集到该patuway的基因ID；
                            URL：Pathway通路图的链接。
                          </div>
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
                          <div className="image-tips image-tip1">
                            柱状图：纵坐标为Pathway，横坐标为Pathway富集的-log10（p-value）；因子图：横坐标为rich
                            factor（候选区域注释到Pathway的基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的基因数目，颜色的深浅表示显著性水平高低；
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
                        ED 的概念由美国学者 Jonathon 等人于 2013
                        年提出，主要用于无亲本测序数据的与性状基因相关联的候选区域的筛选。基于BSA的
                        ED值计算公式如下：
                      </p>
                      <p style={{ textAlign: "center" }}>
                        <img
                          src={require("../../image/edAnalysisIntroduce_img.png")}
                          alt=""
                          style={{ width: "70%" }}
                        />
                      </p>
                      <p>
                        (ATCG)mut：混池1碱基的频率； (ATCG)wt：混池2碱基的频率。
                      </p>
                      <p>
                        为直观反映子代ED值在染色体上的分布情况，对SNP和Indel的ED4值在染色体上的分布分别进行作图。以参考基因组的位置为横坐标，ED4作为纵坐标作图。
                      </p>

                      {this.state.edCalc_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            两个混池ED计算结果统计
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.edCalc_columns}
                              dataSource={this.state.edCalc_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Chr：染色体编号；Pos：在染色体上的位置；Value：对应碱基的ED值；
                          </div>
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
                          <div className="image-tips image-tip1">
                            横坐标为每个染色体上的碱基位置，纵坐标代表SNP或者InDel的ED值的N次方。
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
                        在进行测序前，由于对所有混池样本的性状进行选择，选取极端性状的混池进行测序，即SNP-index
                        值越大，则该位点的SNP
                        与目标性状的连锁强度越高，与目标性状的关联度越高；反之，则该位点的SNP
                        与目标性状的连锁强度越低，与目标性状的关联度越低。
                      </p>
                      <p>
                        在进行测序前，由于对所有混池样本的性状进行选择，选取极端性状的混池进行测序，即SNP-index
                        值越大，则该位点的SNP
                        与目标性状的连锁强度越高，与目标性状的关联度越高；反之，则该位点的SNP
                        与目标性状的连锁强度越低，与目标性状的关联度越低。
                      </p>

                      {this.state.edTarget_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标性状区域分析结果
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.edTarget_columns}
                              dataSource={this.state.edTarget_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Chrom：染色体编号； start：候选区域的起始位置；
                            end：候选区域的终止位置。
                          </div>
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
                          <div className="image-tips image-tip1">
                            横坐标为每个染色体上的碱基位置，纵坐标代表SNP或者InDel的ED值的N次方。每一个点代表一个SNP或者InDel，黑色是拟合线，橙色显示为阈值线。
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
                      目标区域GO富集分析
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
                        编号可用于对应到 GO Term，即功能类别或者细胞定位。
                      </p>
                      <p>
                        GO 的基本单元是 Term，每个 Term 有一个唯一的标示符（由
                        “GO:” 加上7个数字组成，例如 GO:0072669）；每类 Ontology
                        的 Term 通过它们之间的联系( is_a, part_of,
                        regulate)构成一个有向无环的拓扑结构。GOSlim是缩减版的 GO
                        术语，它提供了 GO 注释的概述性结果。
                      </p>
                      <p>
                        我们使用topGO进行GO富集分析，分析时利用GO term
                        注释的候选区域基因对每个term
                        的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;
                        0.05），找出与整个基因组背景相比，候选区域基因显著富集的GO
                        term ，从而确定基因行使的主要生物学功能。
                      </p>

                      {this.state.edTargetGo_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因GO富集分析结果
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
                          <div className="table-tips-other">
                            GO.ID：GO编号；Catergory：GO
                            Term所处的分类；Term：GO条目；Target：候选区域内富集到该GO条目的基因数；Total：富集到该GO条目的总基因数；Pvalue：富集显著性P值；adjustPvalue：P值校正值；Gene：候选区域富集到该条目的基因ID。
                          </div>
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
                          <div className="image-tips image-tip1">
                            柱状图：纵坐标为GO Term，横坐标为GO
                            Term富集的-log10（p-value）；因子图：横坐标为rich
                            factor（候选区域注释到GO Term的基因个数/注释到该GO
                            Term的总基因数），纵坐标为GO
                            Term，图中点的大小表示相应term中注释到的基因数目，颜色的深浅表示显著性水平高低；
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
                      目标区域KEGG富集分析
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
                        ）是一个整合了基因组、化学和系统功能信息的数据库。把从已经完整测序的基因组中得到的基因目录与更高级别的细胞、物种和生态系统水平的系统功能关联起来是KEGG数据库的特色之一。KEGG
                        注释主要包括：（1）KO （KEGG
                        Ortholog）注释，即将分子网络的相关信息进行跨物种注释；（2）KEGG
                        Pathway
                        注释，即代谢通路注释，获得物种内分子间相互作用和反应的网络。
                      </p>
                      <p>
                        我们使用clusterprofiler进行KEGG富集分析，分析时利用KEGG
                        pathway
                        注释的候选区域基因对每个pathway的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;
                        0.05），找出与整个基因组背景相比，候选区域基因显著富集的KEGG
                        pathway ，从而确定基因行使的主要生物学功能。
                      </p>

                      {this.state.edTargetKegg_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因KEGG富集分析结果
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
                          <div className="table-tips-other">
                            PathwayID：KEGG
                            Pathway编号；Pathway：Pathway描述；level1/level2：Pathway在level1或level2水平的分类；Target：候选区域内富集到该GO条目的基因数；Total：富集到该Pathway条目的总基因数；Pvalue：富集显著性P值；adjustPvalue：P值校正值；Gene：候选区域富集到该patuway的基因ID；URL：Pathway通路图的链接；
                          </div>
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
                          <div className="image-tips image-tip1">
                            柱状图：纵坐标为Pathway，横坐标为Pathway富集的-log10（p-value）；因子图：横坐标为rich
                            factor（候选区域注释到Pathway的基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的基因数目，颜色的深浅表示显著性水平高低；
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
                        GradePool-Seq是韩斌研究组开发的一套新的数量性状基因定位方法，该研究提出了一个数量性状基因座（QTL）作图方法，即GradedPool-Seq（GPS），用于快速绘制QTLs图谱，是通过对F2后代的梯度池样本进行全基因组测序，然后进行BSA。从理论上讲，如果一个变异与表型相关的基因密切相关，其p值将相对较小。然而，由于远缘遗传杂交在SNP/InDel信号中存在大量的背景噪声，必须考虑背景噪声的降低。研究中实现的降噪算法是一种非重叠滑动窗口方法，计算在一个确定的基因组区间(~
                        400kb)内，统计上显著的超过设置阈值的变异数与总变异数之比。比值最大的区间，即p值显著的SNPs/Indels群所占比例最高。
                      </p>
                      <p style={{ textAlign: "center" }}>
                        <img
                          src={require("../../image/gpsAnalysisIntroduce_img.png")}
                          alt=""
                          style={{ width: "70%" }}
                        />
                      </p>
                      <p>
                        SNP/InDel采用Radit检验分析在两个混池之间的差异。为了去除假阳性，减少背景噪音，随后统计固定窗口（400kb）内显著SNP/InDel的比值。比值高的地方，即为性状关联区间。
                      </p>
                      <p>显著SNP/InDel过滤条件：</p>
                      <p>
                        (1)过滤掉低质量的snp/InDel，保留质量值大于100的位点：
                      </p>
                      <p>(2)保留深度在5%到95%的位点；</p>
                      <p>(3)过滤掉子代中变异与参考基因一样的位点。</p>

                      {this.state.gpsCalc_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">GPS分析法计算结果</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.gpsCalc_columns}
                              dataSource={this.state.gpsCalc_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Chr：染色体编号；Pos：在染色体上的位置；Pvalue：Ridit（Relative
                            to an identified distribution
                            unit）是一种非参数检验分析方法。会对每个位点的等位基因频率进行计算，然后基于Ridit检验判断其是否显著偏离标准分布，得到一个Pvalue值。位点的Pvalue值越小，即代表这个位点与性状相关联的可能性越高。
                          </div>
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
                      <p>
                        基于GPS方法的程序，对每个变量进行统计检验。Ridit分析，充分检查和分析有序数据，计算其p值，可视化其在染色体上的分布情况。
                      </p>
                      <p>
                        此外，采用了降低背景噪声的策略后，结果以比值图的形式呈现，比值高的地方，即为性状关联区间。
                      </p>

                      {this.state.gpsPlot_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            GPS分析在染色体上的计算结果
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.gpsPlot_columns}
                              dataSource={this.state.gpsPlot_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Chrom：染色体编号；Region
                            start：滑窗的起始位置；Region
                            end：滑窗的终止位置；Ratio：采用滑窗法进行降噪处理，即计算滑窗（400kb）内-ln（p-value）值大于10的位点数与滑窗内总位点数的比值，该值越大与性状越关联。
                          </div>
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
                          <div className="image-tips image-tip1">
                            横坐标是染色体上的SNP位置，纵坐标是对应的-ln（p-value）值。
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
                        Ridit值反映了混池之间基因型频率的差异，在进行测序前，由于对所有混池样本的性状进行选择，选取两个极端性状的混池分别进行测序，Ridit值越大，则该位点的SNP、Indel
                        与目标性状的连锁强度越高，与目标性状的关联度越高；反之，则该位点与目标性状的连锁强度越低，与目标性状的关联度越低。
                      </p>

                      {this.state.gpsTarget_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">GPS法定位区间统计</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.gpsTarget_columns}
                              dataSource={this.state.gpsTarget_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Chrom：染色体编号；start：候选区域的起始位置；end：候选区域的终止位置。
                          </div>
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
                          <div className="image-tips image-tip1">
                            横坐标是染色体上的SNP位置，纵坐标是对应的Ratio值（采用滑窗法进行降噪处理，即计算滑窗（400kb）内-ln（p-value）值大于10的位点数与滑窗内总位点数的比值，该值越大与性状越关联）。
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="seventh_node_four"
                    >
                      目标区域GO富集分析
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
                        编号可用于对应到 GO Term，即功能类别或者细胞定位。
                      </p>
                      <p>
                        GO 的基本单元是 Term，每个 Term 有一个唯一的标示符（由
                        “GO:” 加上7个数字组成，例如 GO:0072669）；每类 Ontology
                        的 Term 通过它们之间的联系( is_a, part_of,
                        regulate)构成一个有向无环的拓扑结构。GOSlim是缩减版的 GO
                        术语，它提供了 GO 注释的概述性结果。
                      </p>
                      <p>
                        我们使用topGO进行GO富集分析，分析时利用GO term
                        注释的候选区域基因对每个term
                        的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;
                        0.05），找出与整个基因组背景相比，候选区域基因显著富集的GO
                        term ，从而确定基因行使的主要生物学功能。
                      </p>

                      {this.state.gpsTargetGo_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因GO富集分析结果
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
                          <div className="table-tips-other">
                            GO.ID：GO编号；Catergory：GO Term所处的分类；
                            Term：GO条目；Target：候选区域内富集到该GO条目的基因数；Total：富集到该GO条目的总基因数；Pvalue：富集显著性P值；adjustPvalue：P值校正值；Gene：候选区域富集到该条目的基因ID。
                          </div>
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
                          <div className="image-tips image-tip1">
                            柱状图：纵坐标为GO Term，横坐标为GO
                            Term富集的-log10（p-value）；因子图：横坐标为rich
                            factor（候选区域注释到GO Term的基因个数/注释到该GO
                            Term的总基因数），纵坐标为GO
                            Term，图中点的大小表示相应term中注释到的基因数目，颜色的深浅表示显著性水平高低；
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
                      目标区域KEGG富集分析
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
                        Ortholog）注释，即将分子网络的相关信息进行跨物种注释；（2）KEGG
                        Pathway
                        注释，即代谢通路注释，获得物种内分子间相互作用和反应的网络。
                      </p>
                      <p>
                        我们使用clusterprofiler进行KEGG富集分析，分析时利用KEGG
                        pathway
                        注释的候选区域基因对每个pathway的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;
                        0.05），找出与整个基因组背景相比，候选区域基因显著富集的KEGG
                        pathway ，从而确定基因行使的主要生物学功能。
                      </p>

                      {this.state.gpsTargetKegg_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因KEGG富集分析结果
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
                          <div className="table-tips-other">
                            PathwayID：KEGG
                            Pathway编号；Pathway：Pathway描述；level1/level2：Pathway在level1或level2水平的分类；Target：候选区域内富集到该GO条目的基因数；Total：富集到该Pathway条目的总基因数；Pvalue：富集显著性P值；adjustPvalue：P值校正值；Gene：候选区域富集到该patuway的基因ID；URL：Pathway通路图的链接。
                          </div>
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
                          <div className="image-tips image-tip1">
                            柱状图：纵坐标为Pathway，横坐标为Pathway富集的-log10（p-value）；因子图：横坐标为rich
                            factor（候选区域注释到Pathway的基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的基因数目，颜色的深浅表示显著性水平高低；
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
                        分别计算每一个多态性位点的SNP-index。针对本项目，每组性状相关样本一起call
                        群体SNP，在进行SNP-index计算之前需要对群体SNP做进一步的过滤，过滤步骤如下见表：
                      </p>
                      <div>
                        <Table
                          columns={[
                            {
                              title: "序号",
                              dataIndex: "orderId"
                            },
                            {
                              title: "过滤条件",
                              dataIndex: "sort"
                            }
                          ]}
                          dataSource={snp_data}
                          bordered
                          pagination={false}
                          rowKey={(record, index) => `tableKey${index}`}
                        />
                      </div>
                      {this.state.mutmapCalc_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            Mutmap分析法得到突变混池index值结果
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.mutmapCalc_columns}
                              dataSource={this.state.mutmapCalc_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Chr：染色体编号；Pos：在染色体上的位置；F2DP：F2样本在该SNP位点上的总测序深度；F2index：F2样本在该位点与野生亲本不一样的等位基因频率；
                          </div>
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
                      <p>
                        为直观反映子代SNP-index在染色体上的分布情况，对SNP-index在染色体上的分布进行作图，结果见Figure_Plot/*.all.slide.png。图中的黑色折线即为以窗口形式展现的SNPindex分布，滑窗分析每个窗口中的SNP-index，以参考基因组的位置为横坐标，画出SNP-index
                        在每一条染色体上的分布图。
                      </p>

                      <div className="image-details">
                        {this.state.mutmapPlot_img.length !== 0 && (
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                        )}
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
                          <div className="image-tips image-tip1">
                            横坐标为各条染色体的名称及其长度，纵坐标代表SNP-index值，点即为SNP-index，红线为窗口下SNP-index的均值，粉色线为99百分位数对应的阈值线，橙色线为95百分位数对应的阈值线。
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
                        在进行测序前，由于对所有混池样本的性状进行选择，选取极端性状的混池进行测序，即SNP-index
                        值越大，则该位点的SNP
                        与目标性状的连锁强度越高，与目标性状的关联度越高；反之，则该位点的SNP
                        与目标性状的连锁强度越低，与目标性状的关联度越低。
                      </p>
                      <p>
                        选取SNP-index值为1的位点作为性状相关的候选位点，得到Target.snp.vcf，对这些SNP位点做注释，统计注释到非同义突变的基因，最终的结果文件见BSA.results.xls。
                      </p>

                      {this.state.mutmapTarget_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            Mutmap法定位目标区域结果
                          </div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.mutmapTarget_columns}
                              dataSource={this.state.mutmapTarget_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Chr：染色体编号；Start：起始碱基在染色体上的位置；End：终止碱基在染色体上的位置；Length（bp）：区间长度。
                          </div>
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
                          <div className="image-tips image-tip1">
                            圈图从外到内依次为：Ⅰ：染色体； Ⅱ：SNP_index分布（绿色：默认95%置信线）。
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
                      目标区域GO富集分析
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
                        编号可用于对应到 GO Term，即功能类别或者细胞定位。
                      </p>
                      <p>
                        GO 的基本单元是 Term，每个 Term 有一个唯一的标示符（由
                        “GO:” 加上7个数字组成，例如 GO:0072669）；每类 Ontology
                        的 Term 通过它们之间的联系( is_a, part_of,
                        regulate)构成一个有向无环的拓扑结构。GOSlim是缩减版的 GO
                        术语，它提供了 GO 注释的概述性结果。
                      </p>
                      <p>
                        我们使用topGO进行GO富集分析，分析时利用GO term
                        注释的候选区域基因对每个term
                        的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;0.05），找出与整个基因组背景相比，候选区域基因显著富集的GO
                        term ，从而确定基因行使的主要生物学功能。
                      </p>

                      {this.state.mutmapTargetGo_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因GO富集分析结果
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
                          <div className="table-tips-other">
                            GO.ID：GO编号；Catergory：GO
                            Term所处的分类；Term：GO条目；Target：候选区域内富集到该GO条目的基因数；Total：富集到该GO条目的总基因数；Pvalue：富集显著性P值；adjustPvalue：P值校正值；Gene：候选区域富集到该条目的基因ID；
                          </div>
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
                          <div className="image-tips image-tip1">
                            柱状图：纵坐标为GO Term，横坐标为GO
                            Term富集的-log10（p-value）；因子图：横坐标为rich
                            factor（候选区域注释到GO Term的基因个数/注释到该GO
                            Term的总基因数），纵坐标为GO
                            Term，图中点的大小表示相应term中注释到的基因数目，颜色的深浅表示显著性水平高低；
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
                      目标区域KEGG富集分析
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
                        Ortholog）注释，即将分子网络的相关信息进行跨物种注释；（2）KEGG
                        Pathway
                        注释，即代谢通路注释，获得物种内分子间相互作用和反应的网络。
                      </p>
                      <p>
                        我们使用clusterprofiler进行KEGG富集分析，分析时利用KEGG
                        pathway
                        注释的候选区域基因对每个pathway的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;
                        0.05），找出与整个基因组背景相比，候选区域基因显著富集的KEGG
                        pathway ，从而确定基因行使的主要生物学功能。
                      </p>

                      {this.state.mutmapTargetKegg_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            目标区域基因KEGG富集分析结果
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
                          <div className="table-tips-other">
                            PathwayID：KEGG
                            Pathway编号；Pathway：Pathway描述；level1/level2：Pathway在level1或level2水平的分类；Target：候选区域内富集到该GO条目的基因数；Total：富集到该Pathway条目的总基因数；
                            Pvalue：富集显著性P值；adjustPvalue：P值校正值；Gene：候选区域富集到该patuway的基因ID；URL：Pathway通路图的链接。
                          </div>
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
                          <div className="image-tips image-tip1">
                            柱状图：纵坐标为Pathway，横坐标为Pathway富集的-log10（p-value）；因子图：横坐标为rich
                            factor（候选区域注释到Pathway的基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的基因数目，颜色的深浅表示显著性水平高低；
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
                        上述候选区域的确定是基于各自分析方法得出的目标区间，本章节为自定义候选区域分析，即老师可以自由放缩区间起止位置或者选定其他区域进行相关的结果展示和富集等分析。
                      </p>
                      <p>
                        在进行测序前，若老师已进行了初定位，则可结合上述分析结果和老师的初定位结果，重新划定候选区域，对候选区域内的标记和基因进行相应的分析，以进一步确定定位结果。
                      </p>
                      {this.state.targetRegion_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">自定义候选区域信息</div>
                          <div className="table-bodys">
                            <Table
                              columns={this.state.targetRegion_columns}
                              dataSource={this.state.targetRegion_table}
                              bordered
                              pagination={false}
                              rowKey={(record, index) => `tableKey${index}`}
                            />
                          </div>
                          <div className="table-tips-other">
                            Chr：染色体编号；Start：起始碱基在染色体上的位置；End：终止碱基在染色体上的位置；Length（bp）：区间长度；
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="ninth_node_two"
                    >
                      自定义区域GO富集分析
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
                        编号可用于对应到 GO Term，即功能类别或者细胞定位。
                      </p>
                      <p>
                        GO 的基本单元是 Term，每个 Term 有一个唯一的标示符（由
                        “GO:” 加上7个数字组成，例如 GO:0072669）；每类 Ontology
                        的 Term 通过它们之间的联系( is_a, part_of,
                        regulate)构成一个有向无环的拓扑结构。GOSlim是缩减版的 GO
                        术语，它提供了 GO 注释的概述性结果。
                      </p>
                      <p>
                        我们使用topGO进行GO富集分析，分析时利用GO term
                        注释的候选区域基因对每个term
                        的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;
                        0.05），找出与整个基因组背景相比，候选区域基因显著富集的GO
                        term ，从而确定基因行使的主要生物学功能。
                      </p>
                      {this.state.targetGo_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            自定义区域基因GO富集分析结果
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
                          <div className="table-tips-other">
                            GO.ID：GO编号；Catergory：GO
                            Term所处的分类；Term：GO条目；Target：候选区域内富集到该GO条目的基因数；Total：富集到该GO条目的总基因数；Pvalue：富集显著性P值；adjustPvalue：P值校正值；Gene：候选区域富集到该条目的基因ID。
                          </div>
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
                          <div className="image-tips image-tip1">
                            柱状图：纵坐标为GO Term，横坐标为GO
                            Term富集的-log10（p-value）；因子图：横坐标为rich
                            factor（候选区域注释到GO Term的基因个数/注释到该GO
                            Term的总基因数），纵坐标为GO
                            Term，图中点的大小表示相应term中注释到的基因数目，颜色的深浅表示显著性水平高低；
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
                      自定义区域KEGG富集分析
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
                        Ortholog）注释，即将分子网络的相关信息进行跨物种注释；（2）KEGG
                        Pathway
                        注释，即代谢通路注释，获得物种内分子间相互作用和反应的网络。
                      </p>
                      <p>
                        我们使用clusterprofiler进行KEGG富集分析，分析时利用KEGG
                        pathway
                        注释的候选区域基因对每个pathway的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
                        &lt;
                        0.05），找出与整个基因组背景相比，候选区域基因显著富集的KEGG
                        pathway ，从而确定基因行使的主要生物学功能。
                      </p>

                      {this.state.targetKegg_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            自定义区域基因KEGG富集分析结果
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
                          <div className="table-tips-other">
                            PathwayID：KEGG
                            Pathway编号；Pathway：Pathway描述；level1/level2：Pathway在level1或level2水平的分类；Target：候选区域内富集到该GO条目的基因数；Total：富集到该Pathway条目的总基因数；Pvalue：富集显著性P值；adjustPvalue：P值校正值；Gene：候选区域富集到该patuway的基因ID；URL：Pathway通路图的链接；
                          </div>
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
                          <div className="image-tips image-tip1">
                            柱状图：纵坐标为Pathway，横坐标为Pathway富集的-log10（p-value）；因子图：横坐标为rich
                            factor（候选区域注释到Pathway的基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的基因数目，颜色的深浅表示显著性水平高低；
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
                        利用primer3 v2.3.6 (Untergasser et al. 2012)分别对筛选到的位点两端设计引物；扩增目 标片段长度控制在 100~400 bp。
                      </p>

                      {this.state.targetSitePrimer_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div className="table-titles">
                            自定义候选区域引物设计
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
                          <div className="table-tips-other">
                            ID：位点ID；FORWARD
                            PRIMER1/2/3(5'-3')：三对引物分别对应的前引物序列；
                            Tm(C)：退火温度；Size：产物大小；REVERSE
                            PRIMER1/2/3(5'-3')：三对引物分别对应的后引物序列；
                            PRODUCT1/2/3
                            size(bp)：3对引物分别对应的扩增产物大小（默认每个位点会根据引物设计软件输出3对引物，各自的产物分别对应PRODUCT1/2/3）；Start(bp)：扩增产物的起始物理位置（bp）；End(bp)：扩增产物的终止物理位置（bp）；
                          </div>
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
                      <p>
                        输入染色体编号、区域的起止物理位置，则可以输出对应位置的参考基因组的序列文件。
                      </p>

                      {this.state.targetSequence_table.length !== 0 && (
                        <div className="table-details">
                          <div className="analysis-result">
                            <span></span>
                            分析结果:
                          </div>
                          <div
                            style={{
                              background: "rgba(0, 0, 0, 0.15)",
                              height: "370px",
                              overflow: "auto",
                              padding: "10px 20px",
                              borderRadius: "10px"
                            }}
                          >
                            {this.state.targetSequence_data.map(
                              (item, index) => {
                                return <p key={index}>{item}</p>;
                              }
                            )}
                          </div>
                          <div className="table-tips-other">
                            ChrID_Start_End：对应自定义输入的染色体编号、输入的起止物理位置。
                          </div>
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
                          columns={bsa_software_columns}
                          dataSource={bsa_software_data}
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
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        质量值（Q值）
                      </p>
                      <p>
                        质量值，简称Q值，是碱基读取错误率p的取整映射结果。目前，Q值与p值的对应关系有两种计算方式：标准Sanger变体计算方式以及早期
                        Solexa管道（如Illumina Genome Analyzer
                        软件）计算方式。以标准Sanger变体方式为例，Q值被称为
                        Phred quality
                        score，它与p值之间的对应关系用以下公式计算得到：
                      </p>
                      <p>Qphred = -10 log10 p</p>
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

                      <p style={{ fontSize: "15px", fontWeight: "700" }}>SNP</p>
                      <p>
                        SNP(Single Nucleotide
                        Polymorphism)，即单核苷酸多态性，主要是指在基因组水平上由单个核苷酸的变异所引起的DNA序列多态性，包括单个碱基的转换、颠换等。
                      </p>
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        InDel
                      </p>
                      <p>
                        InDel是Insertion和Deletion的总称。主要指一些小片段大小的插入和缺失序列。
                      </p>
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>CNV</p>
                      <p>
                        CNV（Copy Number
                        Variation），即拷贝数变异，一般指长度为1
                        kb以上的基因组大片段的拷贝数增加或者减少
                      </p>
                      <p style={{ fontSize: "15px", fontWeight: "700" }}>SV</p>
                      <p>
                        SV（Structural
                        Variation），即染色体结构变异，主要包括大片段的缺失（Deletion,
                        DEL），插入 （Insertion, INS），倒位（Inversion,
                        INV)，染色体内易位（intra-chromosomal translocation,
                        ITX），染色体间易位（Inter-chromosomal translocation,
                        CTX）等。
                      </p>
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <h3
                      className="details-contents-body-title"
                      id="tenth_node_four"
                    >
                      结果文件查看说明
                    </h3>
                    <div className="details-contents-body-contents">
                      <p>
                        结题报告中含有结果目录，可根据结果目录查找各结果分别对应的文件夹。上传的结果数据文件含有Fastq格式、sam/bam格式、VCF格式文件等，查看不同格式文件打开方式介绍如下：
                      </p>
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
                        Sam / Bam 格式
                      </p>
                      <p>
                        Sam格式文件是一种记录序列比对结果的文本格式文件，以TAB为分割符的文本格式，主要用于测序数据mapping到基因组上的结果表示。bam文件sam文件的二进制文件，占用的磁盘空间比sam文本文件小，需要一些工具才能查看其中的内容，如samtools。主流的比对软件，如bwa和bowtie等，输出的结果文件就是sam/bam格式的。
                      </p>
                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <img
                          src={appendixPage_three}
                          alt="introduce_fourth"
                          style={{ width: "50%" }}
                        />
                      </div>
                      <p>
                        sam/bam格式文件包括两部分，以#开头的为注释信息，称为sam/bam文件的头部区，其余为比对结果部分。注释信息部分，都以@开头，用不同的tag表示不同的信息。主要有以下几种tag：
                      </p>

                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        @HD VN:1.0 SO:unsorted （排序类型）
                      </p>
                      <p>
                        头部区第一行：VN是格式版本；SO表示比对排序的类型，有unknown（default），unsorted，queryname和coordinate几种。
                      </p>

                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        @SQ SN:contig1 LN:9401 （序列ID及长度）
                      </p>
                      <p>
                        参考序列名，这些参考序列决定了比对结果sort的顺序，SN是参考序列名；LN是参考序列长度；每个参考序列为一行。
                      </p>

                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        @RG ID:sample01 （样品基本信息）
                      </p>
                      <p>
                        Read Group。1个sample的测序结果为1个Read
                        Group；该sample可以有多个library的测序结果，可以利用bwa
                        mem -R 加上去这些信息。
                      </p>

                      <p>
                        例如：@RG ID:ZX1_ID SM:ZX1 LB:PE400 PU:Illumina PL:Miseq
                      </p>

                      <p>
                        ID：样品的ID号 SM：样品名 LB：文库名 PU：测序仪
                        PL：测序平台
                      </p>

                      <p>
                        这些信息可以在形成sam文件时加入，ID是必须要有的后面是否添加看分析要求
                      </p>

                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        @PG ID:bowtie2 PN:bowtie2
                        VN:2.0.0-beta7（比对所使用的软件及版本）
                      </p>

                      <p>
                        例如：@PG ID:bwa PN:bwa VN:0.7.12-r1039 CL:bwa sampe -a
                        400 -f ZX1.sam -r @RG ID:ZX1_ID SM:ZX1 LB:PE400
                        PU:Illumina PL:Miseq
                        ../0_Reference/Reference_Sequence.fa
                        ZX_HQ_clean_R1.fq.sai ZX_HQ_clean_R2.fq.sai
                        ../2_HQData/ZX_HQ_clean_R1.fq
                        ../2_HQData/ZX_HQ_clean_R2.fq
                      </p>

                      <p>
                        这里的ID是bwa，PN是bwa，VN是0.7.12-r1039版本。CL可以认为是运行程序@RG是上面RG表示的内容，后面是程序内容。
                      </p>

                      <p>
                        比对结果部分包括11个必须字段和一些可选字段。每个字段的内容如下：
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          QNAME：
                        </span>
                        比对片段的编号。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          FLAG：
                        </span>
                        模板比对的情况，数字表示，每一个数字表示一种比对情况，此处的值是符合情况的数字相加总和。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          RNAME：
                        </span>
                        参考序列编号，如果第一部分注释中对SQ-SN进行了定义，这里必须与其保持一致，没有mapping上的序列，是“*”。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          POS：
                        </span>
                        比对上的位置（从1开始计数的，没比对上的为0）。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          MAPQ：
                        </span>
                        mapping的质量。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          CIGAR：
                        </span>
                        参考序列编号，如果第一部分注释中对SQ-SN进行了定义，这里必须与其保持一致，没有mapping上的序列，是“*”。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          RNEXT：
                        </span>
                        另一个片段比对上的参考序列的编号。如果没有另外的片段，此处是“*”，如果是同一片段，用“=”。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          PNEXT：
                        </span>
                        另一个片段比对上的位置。若不可用，此处为“0”。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          TLEN：
                        </span>
                        template的(比对好的片段)的长度，最左边的为正，最右边的为负。单片段比对上或者不可用时，为“0”。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          SEQ:
                        </span>
                        片段的序列信息。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          QUAL：
                        </span>
                        测序质量信息。
                      </p>
                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          Template：
                        </span>
                        （参考序列和比对上的序列共同组成的序列为template）的一些信息
                      </p>

                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        VCF格式
                      </p>

                      <p>
                        VCF格式文件是用于描述变异(包括SNP、INDEL和SV等)结果的文本文件。主流的变异检测的软件，如GATK和SAMtools，输出的结果文件就是VCF格式的。不过二者输出的结果格式上有一点细微的差别。
                      </p>

                      <div style={{ textAlign: "center", padding: "20px" }}>
                        <img
                          src={require("../../image/VCF_image.png")}
                          alt="introduce_fourth"
                          style={{ width: "70%" }}
                        />
                      </div>

                      <p>
                        VCF格式文件包括两部分，以#开头的为表头部分，其余为主体部分。表头部分是对主体部分一些字段的说明。主体部分包括下面几列，其中前9列格式是固定的，后面几列是每个样本的信息。每一列的内容如下：
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          CHROM 和 POS：
                        </span>
                        代表参考序列名和variant的位置；如果是INDEL的话，位置是INDEL的第一个碱基位置。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          ID：
                        </span>
                        variant的ID。比如在dbSNP中有该SNP的id，则会在此行给出；若没有，则用‘.’表示其为一个novel
                        variant。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          REF 和 ALT：
                        </span>
                        参考序列的碱基和 Variant的碱基。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          QUAL：
                        </span>
                        Phred格式(Phred_scaled)的质量值，表示在该位点存在variant的可能性；该值越高，则variant的可能性越大；计算方法：Phred值
                        = -10 * log (1-p) p为variant存在的概率;
                        通过计算公式可以看出值为10的表示错误概率为0.1，该位点为variant的概率为90%。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          FILTER：
                        </span>
                        使用上一个QUAL值来进行过滤的话，是不够的。GATK能使用其它的方法来进行过滤，过滤结果中通过则该值为”PASS”；若variant不可靠，则该项不为“PASS”或“.”。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          INFO：
                        </span>
                        这一行是variant的详细信息，内容很多，后面单独说明。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          FORMAT 和XXX：
                        </span>
                        这两行合起来提供了XXX这个sample的基因型的信息。‘XXX’代表样品名称。
                      </p>

                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        VCF文件中INFO列的信息
                      </p>
                      <p>
                        该列信息最多了，都是以“TAG=Value”,并使用“；”分隔的形式。其中很多的注释信息在VCF文件的头部注释中给出。以下是这些TAG的解释
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          AC
                        </span>
                        (Allele Count) 表示Alternative allele的数目；
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          AF
                        </span>
                        (Allele Frequency) 表示Alternative allele的频率；
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          AN
                        </span>
                        (Allele Number) 表示Allele的总数目。
                      </p>

                      <p>
                        对于1个diploid
                        sample而言：若基因型为0/1，则表示sample为杂合子，Alternative
                        allele数为1(双倍体的sample在该位点只有1个等位基因发生了突变)，Allele的频率为0.5(双倍体的
                        sample在该位点只有50%的等位基因发生了突变)，总的Allele为2。若基因型1/1，则表示sample为纯合的，Alternative
                        allele数为2，Alternative
                        allele的频率为1，总的Allele为2。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          DP：
                        </span>
                        reads覆盖度。是一些reads被过滤掉后的覆盖度。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          Dels：
                        </span>
                        Fraction of Reads Containing Spanning
                        Deletions。进行SNP和INDEL
                        calling的结果中，有该TAG并且值为0表示该位点为SNP，没有则为INDEL。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          FS：
                        </span>
                        使用Fisher’s精确检验来检测strand
                        bias而得到的Fhred格式的p值。该值越小越好。一般进行filter的时候，可以设置
                        FS &lt;10～20。
                      </p>

                      <p>
                        HaplotypeScore：Consistency of the site with at most two
                        segregating haplotypes
                      </p>

                      <p>
                        InbreedingCoeff：Inbreeding coefficient as estimated
                        from the genotype likelihoods per-sample when compared
                        against the Hard-Weinberg expectation
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          MLEAC：
                        </span>
                        Maximum likelihood expectation (MLE) for the allele
                        counts (not necessarily the same as the AC), for each
                        ALT allele, in the same order as listed
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          MLEAF：
                        </span>
                        Maximum likelihood expectation (MLE) for the allele
                        frequency (not necessarily the same as the AF), for each
                        ALT alle in the same order as listed
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          MQ：
                        </span>
                        RMS Mapping Quality
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          MQ0：
                        </span>
                        Total Mapping Quality Zero Reads
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          MQRankSum：
                        </span>
                        Z-score From Wilcoxon rank sum test of Alt vs. Ref read
                        mapping qualities
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          QD：
                        </span>
                        Variant Confidence/Quality by Depth
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          RPA：
                        </span>
                        Number of times tandem repeat unit is repeated, for each
                        allele (including reference)
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          RU：
                        </span>
                        Tandem repeat unit (bases)
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          ReadPosRankSum：
                        </span>
                        Z-score from Wilcoxon rank sum test of Alt vs. Ref read
                        position bias
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          STR：
                        </span>
                        Variant is a short tandem repeat
                      </p>

                      <p style={{ fontSize: "15px", fontWeight: "700" }}>
                        VCF文件中FORMAT列信息
                      </p>

                      <p>
                        FORMAT与后面每一列样品的数据一一对应，前者为格式，后者为格式对应的数据。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          GT：
                        </span>
                        样品的基因型（genotype）。两个数字中间用‘/’分开，这两个数字表示双倍体的sample的基因型。0表示样品中有ref的allele；1表示样品中variant的allele；2表示有第二个variant的allele。因此：0/0表示sample中该位点为纯合的，和ref一致；0/1表示sample中该位点为杂合的，有ref和variant两个基因型；1/1表示sample中该位点为纯合的，和variant一致。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          AD和DP：
                        </span>
                        AD(Allele
                        Depth)为sample中每一种allele的reads覆盖度,在diploid中则是用逗号分割的两个值，前者对应ref基因型，后者对应variant基因型；DP（Depth）为sample中该位点的覆盖度。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          GQ：
                        </span>
                        基因型的质量值(Genotype
                        Quality)。Phred格式(Phred_scaled)的质量值，表示在该位点该基因型存在的可能性；该值越高，则Genotype的可能性越大；计算方法：Phred值
                        = -10 * log (1-p) p为基因型存在的概率。
                      </p>

                      <p>
                        <span style={{ fontWeight: "800", color: "red" }}>
                          PL：
                        </span>
                        指定的三种基因型的质量值(provieds the likelihoods of the
                        given
                        genotypes)。这三种指定的基因型为（0/0,0/1,1/1），这三种基因型的概率总和为1。和之前不一致，该值越大，表明为该种基因型的可能性越小。Phred值=
                        -10 * log (p) p为基因型存在的概率。
                      </p>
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
                        <a>问：BSA分析需要参考基因组信息吗？</a>
                      </p>
                      <p>
                        答：必须要有参考基因组。因为无参考基因组信息（1）变异检测的准确度要低；（2）变异检测率降低。这些都会导致最后无法定位到准确的基因位点。
                      </p>
                      <p>
                        <a>
                          问：测序样本是不是一定需要两个亲本和两个子代混池？
                        </a>
                      </p>
                      <p>
                        答：不一定。比如通过EMS诱变后与野生型回交产生的分离群体，可以只测野生型亲本和一个突变体子代混池。
                      </p>
                      <p>
                        <a>问：可以用简化的测序方法来做BSA性状定位吗？</a>
                      </p>
                      <p>
                        答：不建议。简化的测序方法本来就是抓取基因组的部分信息，很大可能就会漏掉控制性状的基因位点。
                      </p>
                      <p>
                        <a>问：BSA性状定位的准确度如何？</a>
                      </p>
                      <p>
                        答：BSA性状定位的准确度取决于测序深度、混池的样本数、多态性位点的密度、性状考察的准确度、参考基因组的准确度等多种因素。理论上上述因素的指标越高，定位的准确度就越高。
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
                            {bsaReferenceList.map(item => {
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
                        1.1 项目信息
                      </p>
                      <p
                        className="project_detail_other"
                        onClick={() => this.scrollClick("project_detail_other")}
                      >
                        1.2 分析项目及基本要求
                      </p>
                      <p
                        className="project_detail_database"
                        onClick={() =>
                          this.scrollClick("project_detail_database")
                        }
                      >
                        1.3 实验建库流程
                      </p>
                      <p
                        className="analysis_process"
                        onClick={() => this.scrollClick("analysis_process")}
                      >
                        1.4 分析流程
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
