import React, { Component, useState, useEffect } from "react";
import { message, Collapse } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer,
} from "../common/plotCommon/AdjustmentContainer";
import { dispersedColorList, dispersedIconList } from "@/configs/colorMap";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import {
  heatMapColor,
  heatMapcoloArr,
  ColorColpickComponent,
  ChartColorSelect,
  ChartSwitchPlot,
  ChartSelectPlot,
  ChartInputPlot,
  ChartInputNumberPlot,
  ChartRadioComponent,
  ChartSelectIconPlot,
  ChartSliderInputPlot,
  getTokenFn,
  downloadImgTableOtherArr,
} from "../common/analysisCommon/FormComponent";
import {
  removeColPickMethod,
  dataReorganization,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
  getCategoryMethod,
} from "../../utils/tableMethods";
import { cloudPlotMsgSuccess } from "../../utils/utils";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut,
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import * as d3 from "d3";

const downloadArr = [
  {
    type: "svg",
    txt: "下载 SVG 文件",
  },
  {
    type: "png",
    txt: "下载 PNG 图片",
  },
  {
    type: "pdf",
    txt: "下载 PDF 文件",
  },
  {
    type: "table",
    txt: "结果表格",
  },
];

const RightComponent = (props) => {
  const { state, updateState, getFetchData, args } = props;
  const { tab, plot_file_path, columns, data, submitState } = state;

  const [activeKey, setActiveKey] = useState([]);
  // const [] = useState([]);

  const tabFnChange = (value) => {
    updateState({
      tab: value,
    });
  };

  const collapseChange = (value) => {
    setActiveKey(value);
  };

  const callBackFile = (obj, type) => {
    if (type === obj) {
      getFetchData();
    } else {
      updateState({
        submitState: 0,
        data: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path,
      });
    }
  };
  // 提交绘图
  const submitImg = () => {
    console.log("提交绘图");
  };

  return (
    <div className="plot-content-item2">
      {/* 图表切换 */}
      <ChartTitleComponent
        tabFn={tabFnChange}
        tab={tab}
      />
      {/* 图表数据 */}
      <ReconstructionUploadComponent
        tab={tab}
        plot_file_path={plot_file_path}
        callBackFile={callBackFile}
        columns={columns}
        data={data}
        submitState={submitState}
        submitImg={submitImg}
        args={args}
      />
      <AdjustmentContainer tab={tab}>
        <CollapseContainer
          {...{
            collapseChange: collapseChange,
            activeKey: activeKey,
          }}
        ></CollapseContainer>
      </AdjustmentContainer>
    </div>
  );
};

class InterROCPlot extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      tab: 0,
      submitState: 0,
      data: [],
      columns: [],
      plot_file_path: "",
      plot_param: {
        width: 0,
        height: 0,
        modalVisible: false,
        // 图表颜色
        color: "NPG",
        color_list: dispersedColorList.NPG,
        // 线条粗细
        strokeWidth: 2,
        // 参考线
        guideLine: true,
        // 网格线:
        gridLine: false,
        width_rate: 100,
        // 绘制数据
        chartData: [],
        // 主标题
        main_title: "",
        main_title_font: "Arial",
        main_title_color: "#000000",
        main_title_size: 12,
        // x轴设置
        x_title: "1-Specificity (False positive rate)",
        x_title_size: 12,
        x_title_font: "Arial",
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 12,
        x_text_color: "#000000",
        // y轴设置
        y_title: "Sensitivity (True positive rate)",
        y_title_size: 12,
        y_title_font: "Arial",
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 12,
        y_text_color: "#000000",
      },
    };
  }

  // 下载
  downloadButton = (type) => {
    const svg = document.querySelector("#interCorHeatmap-svg");
    const { width, height } = svg.getBoundingClientRect();
    const xml = new XMLSerializer().serializeToString(svg);
    if (!svg) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "热图",
      type: type,
      size: [width, height],
    })
      .then((res) => {
        if (res.data.errMsg === "ok") {
          window.location.href = window.location.origin + res.data.file_url;
        } else {
          message.error("下载失败！");
        }
      })
      .catch(() => {
        message.error("下载失败！");
      });
  };

  // 更新state --利用类组件方便进行同步操作
  updateState = (param, callBack) => {
    this.setState(param, () => {
      if (typeof callBack === "function") {
        callBack();
      }
    });
  };

  // get接口调用
  getFetchData = (id) => {
    handleFetchGet(`${cloudApi.ROCPlot}`)
      .then((res) => {
        if (res.data.code === 2000) {
          const { data_file, plot_data } = res.data;
          const table = dataReorganization(data_file.show_data);
          this.setState({
            data: table.data,
            columns: table.columns,
            plot_file_path: data_file.path,
          });
          console.log(res.data);
        }
      })
      .catch((err) => {
        console.log(err);
      });
  };

  componentDidMount() {
    this.getFetchData();
  }

  render() {
    return (
      <div className="plot">
        <div className="plot-content">
          <div
            className="plot-content-item1"
            id="chartBox"
          >
            {/* 绘图标题  */}
            <CloudTitleComponent
              helpBool={true}
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
          </div>
          <RightComponent
            state={this.state}
            args={this.props.args}
            updateState={this.updateState}
            getFetchData={this.getFetchData}
          />
        </div>
      </div>
    );
  }
}

export default InterROCPlot;
