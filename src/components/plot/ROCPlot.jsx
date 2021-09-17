import React, { Component } from "react";
import { Select, message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import {
  AdjustmentListContainer,
  CommonSetList
} from "../common/plotCommon/AdjustmentContainer";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  ChartSelectPlot,
  ChartSelectPlotType,
  ColorColpickComponent,
  TextStyleComponent,
  ChartRadioComponent,
  ChartSliderInputPlot,
  ChartCheckComponent,
  getTokenFn,
  downloadImgArr
} from "../common/analysisCommon/FormComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
import {
  removeColPickMethod,
  setItem,
  getItem,
  removeItem,
  dispersedColor,
  gradualColor,
  dataReorganization
} from "../../utils/tableMethods";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import $ from "jquery";
import Zmage from "react-zmage";

const { Option, OptGroup } = Select;

const imageArr = [
  { img: "plot_line", value: "solid" },
  { img: "plot_spacing", value: "dashed" },
  { img: "plot_dot", value: "dotted" },
  { img: "plot_dot_line", value: "dashdot" }
];

const fontsize_list = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

const font_list = [
  { name: "Arial", value: "Arial" },
  { name: "Helvetica", value: "Helvetica" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "SimHei", value: "SimHei" },
  { name: "SimSun", value: "SimSun" },
  { name: "KaiTi", value: "KaiTi" }
];

const lineShapeArr = [];
imageArr.forEach(item => {
  let obj = {};
  obj.name = (
    <img
      src={require(`../../image/svgFile/${item.img}.svg`)}
      style={{ width: 180 }}
    />
  );
  obj.value = item.value;
  lineShapeArr.push(obj);
});

const imageTypeArr = [
  {
    icon: "icon-g_Network_border",
    selectIcon: "icon-Network_border",
    name: "全网格边框",
    value: "theme_grid"
  },
  {
    icon: "icon-g_full_border",
    selectIcon: "icon-full_border",
    name: "全边框无网格",
    value: "theme_few"
  },
  {
    icon: "icon-g_left_border",
    selectIcon: "icon-left_border",
    name: "左下边框",
    value: "theme_classic"
  },
  {
    icon: "icon-g_bottom_border",
    selectIcon: "icon-a-bottomborder",
    name: "全网格下边框",
    value: "theme_gdocs"
  },
  {
    icon: "icon-g_rimless",
    selectIcon: "icon-Rimless",
    name: "全网格无边框",
    value: "theme_minimal"
  },
  {
    icon: "icon-g_bg_network",
    selectIcon: "icon-bg_network",
    name: "背景网格",
    value: "theme_gray"
  }
];

const imageTypeArr2 = [
  {
    icon: "icon-g_shape",
    selectIcon: "icon-shape",
    name: "shape",
    value: "shape"
  },
  {
    icon: "icon-bar1",
    selectIcon: "icon-g_bar1",
    name: "bar",
    value: "bar"
  }
];

class ROCPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: "",
      submitTxt: "提交绘图",
      updateTxt: "更新绘图",
      tab: 0,
      submitState: 0,
      updateState: 0,
      project_path: "",
      cloudFile: false,
      error: "",
      columns: [],
      data: [],
      uploadState: false,
      plot_file_path: "",
      isFontweight: false,
      download_obj: {},
      downloadUrl: "",
      fileState: 0,
      select: false,
      chartState: false,
      ROCState: false,
      CiState: false,
      themeState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        color_map: "Set2",
        theme: "theme_classic",
        show_guides: true,
        smooth_guides: false,
        smooth_curve: "none",
        coordinate: "sen"
      },
      ROCParam: {
        line_width: 2,
        line_style: "solid"
      },
      CiParam: {
        ci: "none",
        type: "shape",
        eline_width: 1,
        capthick: 1,
        capsize: 2,
        error_frequence: 10,
        shape_fill_color: "#ADD8E6",
        shape_border_color: "#000000",
        shape_border_width: 1
      },
      themeParam: {
        title_t: "",
        title_fontsize: 20,
        title_family: "Arial",
        title_color: "#000000"
      },
      xaxisParam: {
        x_label_xlabel: "Specificity(%)",
        x_label_family: "Arial",
        x_label_fontsize: 14,
        x_label_color: "#000000",
        x_ticks_labelsize: 8,
        x_ticks_labelcolor: "#000000"
      },
      yaxisParam: {
        y_label_ylabel: "Sensitivity(%)",
        y_label_family: "Arial",
        y_label_fontsize: 14,
        y_label_color: "#000000",
        y_ticks_labelsize: 8,
        y_ticks_labelcolor: "#000000"
      },
      legendParam: {
        legend_family: "Arial",
        legend_size: 10
      },
      chartOpen: false
    };
    this.timeOut = null;
  }

  componentDidMount() {
    if (getItem("ROCPlot")) {
      this.setState({
        ...getItem("ROCPlot"),
        updateState: 2
      });
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn(false);
      }
    }
  }

  previewData = project_id => {
    let {
      chartParam,
      ROCParam,
      CiParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      ROCParam: ROCParam,
      CiParam: CiParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    };
    handleFetchGet("/plottool/roc_plot/" + project_id).then(res => {
      if (res.data.code === 2000) {
        console.log(res.data);
        let resource = res.data;
        let plot_file_path = resource.data_file.path;
        let table = dataReorganization(resource.data_file.show_data);
        let project_path = resource.plot_data.png;
        const download_obj = { png: "", pdf: "", svg: "" };
        download_obj["pdf"] = resource.plot_data.pdf;
        download_obj["png"] = resource.plot_data.png;
        download_obj["svg"] = resource.plot_data.svg;
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param["chartParam"][key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (ROCParam.hasOwnProperty(key)) {
            param["ROCParam"][key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (CiParam.hasOwnProperty(key)) {
            param["CiParam"][key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (themeParam.hasOwnProperty(key)) {
            param["themeParam"][key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (xaxisParam.hasOwnProperty(key)) {
            param["xaxisParam"][key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (yaxisParam.hasOwnProperty(key)) {
            param["yaxisParam"][key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (legendParam.hasOwnProperty(key)) {
            param["legendParam"][key] = value;
          }
        }
        this.setState(
          {
            ...param,
            isFontweight: true,
            plot_file_path: plot_file_path,
            project_path: project_path + "?random=" + new Date().toUTCString(),
            submitState: 2,
            updateState: 2,
            tab: 1,
            columns: table.columns,
            data: table.data,
            download_obj: download_obj,
            chartOpen: true,
            project_id: project_id
          },
          () => {
            this.saveArg();
          }
        );
      }
    });
  };
  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false,
          submitState: 0,
          plot_file_path: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path);
        }
      );
    }
  }

  getCloudData = path => {
    getShowTableResponse(path).then(res => {
      let obj = getShowTable(res);
      this.setState(
        {
          ...obj
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              uploadState: false,
              error: ""
            });
          }, 3000);
        }
      );
    });
  };
  componentWillUnmount() {
    removeColPickMethod();
    removeItem("ROCPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/roc_plot/").then(res => {
      if (res.data.code === 2000) {
        const data = res.data;
        const dataSource = dataReorganization(data.data_file.show_data);
        const download_obj = { png: "", pdf: "", svg: "" };
        download_obj.pdf = data.plot_data.pdf;
        download_obj.png = data.plot_data.png;
        download_obj.svg = data.plot_data.svg;
        this.setState({
          plot_file_path: data.data_file.path,
          downloadUrl: data.data_file.path,
          isFontweight: isFontweight,
          error: "",
          submitState: 0,
          columns: dataSource.columns,
          data: dataSource.data,
          download_obj: download_obj,
          project_path:
            data.plot_data.png + "?random=" + new Date().toUTCString()
        });
      } else {
        this.setState({
          downloadUrl: "",
          error: (res && res.data && res.data.message) || "示例文件出错啦"
        });
      }
    });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  fileTab = index => {
    if (!getTokenFn() && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile: true
      });
    }
    this.setState({
      fileState: index,
      select: false
    });
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
  };

  diagramFn = name => {
    if (!getTokenFn() || !this.state.chartOpen) {
      return false;
    }
    this.colorSelectWrap();
    this.setState({
      [name]: !this.state[name]
    });
  };

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    this.forceUpdate();
    if (name == "type") {
      this.setState({}, () => {
        this.colorSelectWrap();
      });
    }
  };

  colorSelectWrap = () => {
    const { CiParam, themeParam, xaxisParam, yaxisParam } = this.state;
    this.colorSelect(CiParam, "shape_fill_color", ".shape-fill-color");
    this.colorSelect(CiParam, "shape_border_color", ".shape-border-color");
    this.colorSelect(themeParam, "title_color", ".title-fontcolor");
    this.colorSelect(xaxisParam, "x_label_color", ".x-label-fontcolor");
    this.colorSelect(xaxisParam, "x_ticks_labelcolor", ".x-ticks-color");
    this.colorSelect(yaxisParam, "y_label_color", ".y-label-fontcolor");
    this.colorSelect(yaxisParam, "y_ticks_labelcolor", ".y-ticks-color");
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.forceUpdate();
        $(val).colpickHide();
      }
    });
  };

  paramsFn = submit => {
    const params = {};
    const {
      chartParam,
      ROCParam,
      CiParam,
      xaxisParam,
      yaxisParam,
      themeParam,
      legendParam,
      plot_file_path,
      project_id
    } = this.state;
    params.plot_param = Object.assign(
      {},
      chartParam,
      ROCParam,
      CiParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    if (submit) {
      params.data_file = plot_file_path;
    } else {
      params.project_id = project_id;
    }
    return params;
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      plot_file_path: stateValue.plot_file_path,
      chartParam: stateValue.chartParam,
      ROCParam: stateValue.ROCParam,
      CiParam: stateValue.CiParam,
      themeParam: stateValue.themeParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      legendParam: stateValue.legendParam,
      project_id: stateValue.project_id,
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_path: stateValue.project_path,
      download_obj: stateValue.download_obj,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen
    };
    setItem("ROCPlot", plotparams);
  };

  submitImg = () => {
    if (!getTokenFn()) {
      this.props.args.showPopup(1);
      return false;
    }
    if (this.state.submitState !== 0) {
      return false;
    }
    let params = this.paramsFn(true);
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson("/plottool/roc_plot/", params)
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 0,
            updateState: 0,
            submitTxt: "提交绘图"
          });
          message.warning(res.data.message);
        } else {
          message.success("绘图成功");
          const download_obj = { png: "", pdf: "", svg: "" };
          download_obj.pdf = res.data.plot_data.pdf;
          download_obj.png = res.data.plot_data.png;
          download_obj.svg = res.data.plot_data.svg;
          this.setState(
            {
              project_path:
                res.data.plot_data.png + "?random=" + new Date().toUTCString(),
              tab: 1,
              submitState: 2,
              updateState: 2,
              chartOpen: true,
              submitTxt: "提交绘图",
              download_obj: download_obj,
              project_id: res.data.project_id
            },
            () => {
              this.saveArg();
            }
          );
        }
      })
      .catch(() => {
        this.setState({
          submitState: 0,
          updateState: 0,
          submitTxt: "提交绘图"
        });
      });
  };

  updateImg = () => {
    if (!this.state.updateState) {
      return false;
    }
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    let params = this.paramsFn(false);
    handleFetchPut("/plottool/roc_plot/", params).then(res => {
      this.setState({
        updateState: 2,
        updateTxt: "更新绘图"
      });
      if (res.data.code === 2000) {
        message.success("更新成功");
        const download_obj = { png: "", pdf: "", svg: "" };
        download_obj.pdf = res.data.plot_data.pdf;
        download_obj.png = res.data.plot_data.png;
        download_obj.svg = res.data.plot_data.svg;
        this.setState(
          {
            project_path:
              res.data.plot_data.png + "?random=" + new Date().toUTCString(),
            download_obj: download_obj
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        message.error("更新失败");
      }
    });
  };

  downloadButton = value => {
    window.location.href = this.state.download_obj[value];
  };

  callBackFile = (obj, success) => {
    if (success) {
      const dataSource = dataReorganization(
        obj.show_data.length > 51 ? obj.show_data.slice(0, 51) : obj.show_data
      );
      this.setState(
        {
          submitState: 0,
          data: dataSource.data,
          uploadState: true,
          columns: dataSource.columns,
          plot_file_path: obj.file_save_path,
          isFontweight: true,
          error: "文件上传成功"
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              error: "",
              uploadState: false
            });
          }, 3000);
        }
      );
    } else {
      this.setState({
        error: obj.error
      });
    }
  };

  render() {
    const {
      tab,
      submitState,
      submitTxt,
      project_path,
      error,
      uploadState,
      plot_file_path,
      isFontweight,
      fileState,
      select,
      columns,
      data,
      chartParam,
      ROCParam,
      CiParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      chartOpen,
      chartState,
      CiState,
      ROCState,
      themeState,
      xaxisState,
      yaxisState,
      legendState,
      downloadUrl,
      updateState,
      updateTxt
    } = this.state;

    return (
      <div className="plot flower-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              helpTitle="查看帮助"
              title="ROC曲线"
              downloadState={true}
              downloadArr={downloadImgArr}
              downloadButton={this.downloadButton}
            />
            <div className="plot-content-img-box">
              <div
                style={{
                  marginTop: "35px",
                  height: "90%",
                  overflow: "auto",
                  textAlign: "center"
                }}
              >
                <Zmage
                  className="zmage-container"
                  style={{ width: "80%" }}
                  src={project_path}
                />
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileComponentOther
              tab={tab}
              downloadUrl={downloadUrl}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              callBackFile={this.callBackFile}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={data}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              isCorrelation={true}
            />
            <AdjustmentListContainer tab={tab}>
              <CommonSetList
                {...{
                  commonState: chartState,
                  diagramFn: () => {
                    this.diagramFn("chartState");
                  },
                  chartOpen: chartOpen,
                  name: "图表设置"
                }}
              >
                <div className="chart-color cancel-border-bottom">
                  <div className="chart-color-item1 new-chart-title">
                    图表颜色
                  </div>
                  <Select
                    value={chartParam.color_map}
                    className="chart-color-select new-right-element"
                    onChange={value =>
                      this.formValueChange(value, "color_map", "chartParam")
                    }
                  >
                    <OptGroup label="离散型">
                      {dispersedColor.map((item, index) => {
                        return (
                          <Option key={index} value={item.name}>
                            <div className="select-icon-column">
                              <IconFontSymbol icon={item.icon} />
                              <span>{item.name}</span>
                            </div>
                          </Option>
                        );
                      })}
                    </OptGroup>
                    <OptGroup label="渐变型">
                      {gradualColor.map((item, index) => {
                        return (
                          <Option key={index} value={item.name}>
                            <div className="select-icon-column">
                              <IconFontSymbol icon={item.icon} />
                              <span>{item.name}</span>
                            </div>
                          </Option>
                        );
                      })}
                    </OptGroup>
                  </Select>
                </div>
                <ChartSelectPlotType
                  {...{
                    imageTypeArr: imageTypeArr,
                    name: "theme",
                    param: chartParam,
                    param_name: "chartParam",
                    formValueChange: this.formValueChange
                  }}
                />
                <ChartCheckComponent
                  {...{
                    param_name: "chartParam",
                    name: "show_guides",
                    param: chartParam,
                    element_name: "图表样式",
                    check_name: "显示参考线",
                    formValueChange: this.formValueChange,
                    style: { marginTop: "15px" }
                  }}
                />
                <ChartSelectPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "smooth_curve",
                    element_name: "平滑曲线",
                    selectArr: [
                      { name: "不平滑", value: "none" },
                      { name: "S-G滤波器", value: "sg_filter" },
                      { name: "贝塞尔", value: "bezier" },
                      { name: "高阶贝塞尔", value: "n_bezier" }
                    ],
                    formValueChange: this.formValueChange
                  }}
                />
                {chartParam.smooth_curve !== "none" && (
                  <ChartRadioComponent
                    {...{
                      name: "smooth_guides",
                      param: chartParam,
                      param_name: "chartParam",
                      element_name: "真实数据",
                      radioArr: [
                        { name: "显示", value: true },
                        { name: "隐藏", value: false }
                      ],
                      formValueChange: this.formValueChange
                    }}
                  />
                )}
                <ChartRadioComponent
                  {...{
                    name: "coordinate",
                    param: chartParam,
                    param_name: "chartParam",
                    element_name: "坐标系统",
                    className: "other-class-radio",
                    radioArr: [
                      { name: "敏感性-特异性", value: "sen" },
                      { name: "真阳性-假阳性", value: "tpr" }
                    ],
                    formValueChange: this.formValueChange,
                    style: { marginTop: "20px" }
                  }}
                />
              </CommonSetList>
              <CommonSetList
                {...{
                  commonState: ROCState,
                  diagramFn: () => {
                    this.diagramFn("ROCState");
                  },
                  chartOpen: chartOpen,
                  name: "ROC曲线设置"
                }}
              >
                <ChartSliderInputPlot
                  {...{
                    param: ROCParam,
                    param_name: "ROCParam",
                    name: "line_width",
                    element_name: "线条粗细",
                    formValueChange: this.formValueChange,
                    min: 1,
                    max: 10,
                    step: 1
                  }}
                />
                <ChartSelectPlot
                  {...{
                    param: ROCParam,
                    param_name: "ROCParam",
                    name: "line_style",
                    element_name: "线条样式",
                    selectArr: lineShapeArr,
                    formValueChange: this.formValueChange
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: CiState,
                  diagramFn: () => {
                    this.diagramFn("CiState");
                  },
                  chartOpen: chartOpen,
                  name: "置信度设置"
                }}
              >
                <ChartRadioComponent
                  {...{
                    name: "ci",
                    param: CiParam,
                    param_name: "CiParam",
                    element_name: "置信度",
                    radioArr: [
                      { name: "无", value: "none" },
                      { name: "0.95", value: 95 },
                      { name: "0.99", value: 99 }
                    ],
                    formValueChange: this.formValueChange
                  }}
                />
                <ChartSelectPlotType
                  {...{
                    imageTypeArr: imageTypeArr2,
                    name: "type",
                    param: CiParam,
                    param_name: "CiParam",
                    element_name: "类型",
                    formValueChange: this.formValueChange
                  }}
                />
                {CiParam.type == "shape" ? (
                  <div>
                    <ColorColpickComponent
                      {...{
                        classType: "shape-fill-color",
                        colpick_color: CiParam.shape_fill_color,
                        title: "填充色",
                        style: { marginTop: "15px" }
                      }}
                    />
                    <ColorColpickComponent
                      {...{
                        classType: "shape-border-color",
                        colpick_color: CiParam.shape_border_color,
                        title: "边缘线颜色"
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: CiParam,
                        param_name: "CiParam",
                        name: "shape_border_width",
                        element_name: "边缘线粗细",
                        formValueChange: this.formValueChange,
                        min: 1,
                        max: 10,
                        step: 1
                      }}
                    />
                  </div>
                ) : (
                  <div>
                    <ChartSelectPlot
                      {...{
                        param: CiParam,
                        param_name: "CiParam",
                        name: "error_frequence",
                        element_name: "抽样频率",
                        selectArr: [5, 10, 20],
                        formValueChange: this.formValueChange,
                        style: { marginTop: "15px" }
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: CiParam,
                        param_name: "CiParam",
                        name: "eline_width",
                        element_name: "线条粗细",
                        formValueChange: this.formValueChange,
                        min: 1,
                        max: 5,
                        step: 1
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: CiParam,
                        param_name: "CiParam",
                        name: "capthick",
                        element_name: "帽子厚度",
                        formValueChange: this.formValueChange,
                        min: 0,
                        max: 5,
                        step: 1
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: CiParam,
                        param_name: "CiParam",
                        name: "capsize",
                        element_name: "帽子宽度",
                        formValueChange: this.formValueChange,
                        min: 0,
                        max: 5,
                        step: 1
                      }}
                    />
                  </div>
                )}
              </CommonSetList>
              <CommonSetList
                {...{
                  commonState: themeState,
                  diagramFn: () => {
                    this.diagramFn("themeState");
                  },
                  chartOpen: chartOpen,
                  name: "主标题设置"
                }}
              >
                <TextStyleComponent
                  {...{
                    param: themeParam,
                    param_name: "themeParam",
                    title: "title_t",
                    title_font: "title_family",
                    title_size: "title_fontsize",
                    formValueChange: this.formValueChange,
                    classType: "title-fontcolor",
                    color_key: "title_color",
                    fontsize_list: fontsize_list,
                    font_list: font_list
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: xaxisState,
                  diagramFn: () => {
                    this.diagramFn("xaxisState");
                  },
                  chartOpen: chartOpen,
                  name: "X轴设置"
                }}
              >
                <TextStyleComponent
                  {...{
                    param: xaxisParam,
                    param_name: "xaxisParam",
                    title: "x_label_xlabel",
                    title_font: "x_label_family",
                    title_size: "x_label_fontsize",
                    formValueChange: this.formValueChange,
                    classType: "x-label-fontcolor",
                    color_key: "x_label_color",
                    fontsize_list: fontsize_list,
                    font_list: font_list
                  }}
                />
                <div className="third-title tag-common-plot">标签样式</div>
                <ChartSelectPlot
                  {...{
                    param: xaxisParam,
                    param_name: "xaxisParam",
                    name: "x_ticks_labelsize",
                    element_name: "字体大小",
                    selectArr: fontsize_list,
                    formValueChange: this.formValueChange
                  }}
                />
                <ColorColpickComponent
                  {...{
                    classType: "x-ticks-color",
                    colpick_color: xaxisParam.x_ticks_labelcolor,
                    title: "字体颜色"
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: yaxisState,
                  diagramFn: () => {
                    this.diagramFn("yaxisState");
                  },
                  chartOpen: chartOpen,
                  name: "Y轴设置"
                }}
              >
                <TextStyleComponent
                  {...{
                    param: yaxisParam,
                    param_name: "yaxisParam",
                    title: "y_label_ylabel",
                    title_font: "y_label_family",
                    title_size: "y_label_fontsize",
                    formValueChange: this.formValueChange,
                    classType: "y-label-fontcolor",
                    color_key: "y_label_color",
                    fontsize_list: fontsize_list,
                    font_list: font_list
                  }}
                />
                <div className="third-title tag-common-plot">标签样式</div>
                <ChartSelectPlot
                  {...{
                    param: yaxisParam,
                    param_name: "yaxisParam",
                    name: "y_ticks_labelsize",
                    element_name: "字体大小",
                    selectArr: fontsize_list,
                    formValueChange: this.formValueChange
                  }}
                />
                <ColorColpickComponent
                  {...{
                    classType: "y-ticks-color",
                    colpick_color: yaxisParam.y_ticks_labelcolor,
                    title: "字体颜色"
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: legendState,
                  diagramFn: () => {
                    this.diagramFn("legendState");
                  },
                  chartOpen: chartOpen,
                  name: "图例设置"
                }}
              >
                <ChartSelectPlot
                  {...{
                    param: legendParam,
                    param_name: "legendParam",
                    name: "legend_size",
                    element_name: "字体大小",
                    selectArr: fontsize_list,
                    formValueChange: this.formValueChange
                  }}
                />
                <ChartSelectPlot
                  {...{
                    param: legendParam,
                    param_name: "legendParam",
                    name: "legend_family",
                    element_name: "字体",
                    selectArr: font_list,
                    formValueChange: this.formValueChange
                  }}
                />
              </CommonSetList>
            </AdjustmentListContainer>
            {tab === 1 && (
              <UpdateComponent
                updateImg={this.updateImg}
                updateState={updateState}
                updateTxt={updateTxt}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default ROCPlot;
