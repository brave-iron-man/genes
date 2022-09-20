import React, { Component } from "react";
import { message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer
} from "../common/plotCommon/AdjustmentContainer";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  heatMapcoloArr,
  ColorColpickComponent,
  ChartColorSelect,
  ChartSwitchPlot,
  ChartSelectPlot,
  ChartInputNumberPlot,
  ChartRadioComponent,
  ChartSelectIconPlot,
  ChartSliderInputPlot,
  getTokenFn,
  downloadImgTableOtherArr
} from "../common/analysisCommon/FormComponent";
import {
  removeColPickMethod,
  dataReorganization,
  setItem,
  getItem,
  removeItem
} from "../../utils/tableMethods";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import Zmage from "react-zmage";
const colorsList = heatMapcoloArr;
const plot_arr = [
  { name: "circle", value: "circle", icon: "icon-circle1" },
  { name: "color", value: "color", icon: "icon-heatmap1" },
  { name: "ellipse", value: "ellipse", icon: "icon-oval" },
  { name: "number", value: "number", icon: "icon-number" },
  { name: "pie", value: "pie", icon: "icon-pie" },
  { name: "shade", value: "shade", icon: "icon-shadow" },
  { name: "square", value: "square", icon: "icon-Square" }
];
const correlation_arr = [0.2, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.2];
const color_backup = {
  first_color: "BrBG",
  second_color: "PiYG",
  third_color: "RdBu",
  fourth_color: "bl2rd",
  fifth_color: "gnbu",
  sixth_color: "Gwr",
  seventh_color: "matlablike",
  eighth_color: "Bwr"
};

class CorHeatmap extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: "",
      updateTxt: "更新绘图",
      tab: 0,
      submitState: 0,
      updateState: 0,
      project_path: "",

      columns: [],
      data: [],
      plot_file_path: "",

      columns2: [],
      data2: [],
      plot_file_path2: "",
      activeKey: [],
      chartParam: {
        color_tip: "eighth_color",
        color: "Bwr",
        visualization_method: "color"
      },
      parameterParam: {
        cor_method: "spearman",
        pch_star: true,
        sig_level: 0.01,
        pch_cex: 0.5,
        pch_col: "#000000",
        p_m: 0.05,
        r_m: 0.6,
        rm_sp: true,
        num_taxa: 50
      },
      tagParam: {
        tl_col: "#000000",
        tl_cex: 0.6
      },
      legendParam: {
        family: "sans",
        cl_cex: 0.6,
        cl_ratio: 0.2
      },
      chartOpen: false
    };
  }

  componentDidMount() {
    if (getItem("CorHeatmap")) {
      this.setState({
        updateState: 2,
        ...getItem("CorHeatmap")
      });
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
  }

  previewData = project_id => {
    let { chartParam, parameterParam, legendParam, tagParam } = this.state;
    let param = {
      chartParam: chartParam,
      parameterParam: parameterParam,
      legendParam: legendParam,
      tagParam: tagParam
    };
    handleFetchGet(`${cloudApi.CorHeatmap}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data;
        let plot_file_path = resource.data_file.path,
          plot_file_path2 = resource.factor_file.path;
        let table = dataReorganization(resource.data_file.show_data),
          table2 = dataReorganization(resource.factor_file.show_data);
        let project_path = resource.plot_data.png.preview;

        const download_obj = { png: "", pdf: "", table: "" };
        download_obj.pdf = resource.plot_data.pdf.down_url;
        download_obj.png = resource.plot_data.png.down_url;
        download_obj.table = resource.plot_data.table;

        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param.chartParam[key] = value;
          }
          if (legendParam.hasOwnProperty(key)) {
            param.legendParam[key] = value;
          }
          if (parameterParam.hasOwnProperty(key)) {
            param.parameterParam[key] = value;
          }
          if (tagParam.hasOwnProperty(key)) {
            param.tagParam[key] = value;
          }
        }

        this.setState(
          {
            ...param,
            plot_file_path: plot_file_path,
            plot_file_path2: plot_file_path2,
            data: table.data,
            columns: table.columns,
            data2: table2.data,
            columns2: table2.columns,
            project_path: project_path + "?random=" + new Date().toUTCString(),
            download_obj: download_obj,
            submitState: 1,
            updateState: 2,
            tab: 1,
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

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("CorHeatmap");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.CorHeatmap).then(res => {
      if (res.data.code === 2000) {
        const data = res.data.data,
          factor_data = res.data.factor;
        const dataSource = dataReorganization(data.show_data),
          factor_show = dataReorganization(factor_data.show_factor);
        const download_obj = { png: "", pdf: "", table: "" };
        download_obj.pdf = res.data.sample_data.pdf.down_url;
        download_obj.png = res.data.sample_data.png.down_url;
        download_obj.table = res.data.sample_data.table;
        this.setState({
          plot_file_path: data.data_path,
          plot_file_path2: factor_data.factor_path,
          columns: dataSource.columns,
          data: dataSource.data,
          columns2: factor_show.columns,
          data2: factor_show.data,
          submitState: 0,
          project_path:
            res.data.sample_data.png.preview +
            "?random=" +
            new Date().toUTCString(),
          download_obj: download_obj
        });
      }
    });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  formValueChange = (value, name, param) => {
    const { chartParam, parameterParam } = this.state;
    if (param == "chartParam") {
      if (name == "color_tip") {
        chartParam.color = color_backup[value];
      }
      chartParam[name] = value;
    } else {
      this.state[param][name] = value;
    }
    if (name == "pch_star" && value == true) {
      this.colorSelect(parameterParam, "pch_col", ".sign-color");
    }
    this.forceUpdate();
  };

  colorSelectWrap = () => {
    const { parameterParam, tagParam } = this.state;
    this.colorSelect(parameterParam, "pch_col", ".sign-color");
    this.colorSelect(tagParam, "tl_col", ".tag-color");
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
      legendParam,
      parameterParam,
      tagParam,
      plot_file_path,
      plot_file_path2,
      project_id
    } = this.state;
    params.plot_param = Object.assign(
      {},
      chartParam,
      parameterParam,
      legendParam,
      tagParam
    );
    if (submit) {
      params.data_file = plot_file_path;
      params.factor_file = plot_file_path2;
    } else {
      params.project_id = project_id;
    }
    return params;
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      plot_file_path: stateValue.plot_file_path,
      plot_file_path2: stateValue.plot_file_path2,
      chartParam: stateValue.chartParam,
      legendParam: stateValue.legendParam,
      tagParam: stateValue.tagParam,
      parameterParam: stateValue.parameterParam,
      project_id: stateValue.project_id,
      data: stateValue.data,
      columns: stateValue.columns,
      data2: stateValue.data2,
      columns2: stateValue.columns2,
      submitState: stateValue.submitState,
      project_path: stateValue.project_path,
      download_obj: stateValue.download_obj,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen
    };
    setItem("CorHeatmap", plotparams);
  };

  submitImg = () => {
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.CorHeatmap, this.paramsFn(true))
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 0,
            updateState: 0
          });
          message.warning(res.data.message);
        } else {
          message.success("绘图成功");
          const download_obj = { png: "", pdf: "", table: "" };
          download_obj.pdf = res.data.plot_data.pdf.down_url;
          download_obj.png = res.data.plot_data.png.down_url;
          download_obj.table = res.data.plot_data.table;
          this.setState(
            {
              project_path:
                res.data.plot_data.png.preview +
                "?random=" +
                new Date().toUTCString(),
              tab: 1,
              submitState: 1,
              updateState: 2,
              download_obj: download_obj,
              project_id: res.data.project_id,
              chartOpen: true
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
          updateState: 0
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
    handleFetchPut(cloudApi.CorHeatmap, this.paramsFn(false)).then(res => {
      this.setState({
        updateState: 2,
        updateTxt: "更新绘图"
      });
      if (res.data.code === 2000) {
        message.success("更新成功");
        const download_obj = { png: "", pdf: "", table: "" };
        download_obj.pdf = res.data.plot_data.pdf.down_url;
        download_obj.png = res.data.plot_data.png.down_url;
        download_obj.table = res.data.plot_data.table;
        this.setState(
          {
            project_path:
              res.data.plot_data.png.preview +
              "?random=" +
              new Date().toUTCString(),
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

  callBackFile = (obj, type, index) => {
    let number = index >= 1 ? index + 1 : "";
    if (type == obj) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        [`data${number}`]: obj.data,
        [`columns${number}`]: obj.columns,
        [`plot_file_path${number}`]: obj.file_save_path
      });
    }
  };

  collapseChange = value => {
    this.setState(
      {
        activeKey: value
      },
      () => {
        this.colorSelectWrap();
      }
    );
  };

  render() {
    const {
      tab,
      submitState,
      project_path,
      columns,
      data,
      plot_file_path,
      columns2,
      data2,
      plot_file_path2,
      chartParam,
      parameterParam,
      tagParam,
      legendParam,
      chartOpen,
      updateState,
      updateTxt,
      activeKey
    } = this.state;
    const panelState = getTokenFn() !== null && chartOpen ? false : true;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              downloadState={true}
              downloadArr={downloadImgTableOtherArr}
              downloadButton={this.downloadButton}
            />
            <div className="plot-content-img-box">
              <div
                style={{ marginTop: "35px", height: "90%", overflow: "auto" }}
              >
                <Zmage
                  className="zmage-container"
                  style={{ width: "100%" }}
                  src={project_path}
                />
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <ReconstructionMultipleUploadComponent
              tab={tab}
              submitState={submitState}
              uploadFileTile={["数据文件", "因子文件"]}
              args={this.props.args}
              submitImg={this.submitImg}
              callBackFile={this.callBackFile}
              plot_file_path={plot_file_path}
              columns={columns}
              data={data}
              plot_file_path2={plot_file_path2}
              columns2={columns2}
              data2={data2}
            />

            <AdjustmentContainer tab={tab}>
              <CollapseContainer
                {...{
                  collapseChange: this.collapseChange,
                  activeKey: activeKey
                }}
              >
                {PanelContainer(
                  "图表设置",
                  "chartParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartColorSelect
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "color_tip",
                        formValueChange: this.formValueChange,
                        selectList: colorsList
                      }}
                    />
                    <ChartSelectIconPlot
                      {...{
                        param_name: "chartParam",
                        name: "visualization_method",
                        param: chartParam,
                        element_name: "图形样式",
                        selectIconList: plot_arr,
                        formValueChange: this.formValueChange
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "参数调整",
                  "parameterParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartSelectPlot
                      {...{
                        param_name: "parameterParam",
                        param: parameterParam,
                        name: "cor_method",
                        formValueChange: this.formValueChange,
                        element_name: "相关性算法",
                        selectArr: ["pearson", "kendall", "spearman"]
                      }}
                    />
                    <ChartSwitchPlot
                      {...{
                        param_name: "parameterParam",
                        param: parameterParam,
                        name: "pch_star",
                        formValueChange: this.formValueChange,
                        element_name: "显示星标"
                      }}
                    />
                    {parameterParam.pch_star ? (
                      <ChartSelectPlot
                        {...{
                          param: parameterParam,
                          param_name: "parameterParam",
                          name: "sig_level",
                          formValueChange: this.formValueChange,
                          selectArr: [0.001, 0.01, 0.05],
                          element_name: "星标水平"
                        }}
                      />
                    ) : null}
                    {parameterParam.pch_star ? (
                      <ChartSliderInputPlot
                        {...{
                          param: parameterParam,
                          param_name: "parameterParam",
                          name: "pch_cex",
                          element_name: "星标大小",
                          formValueChange: this.formValueChange,
                          min: 0,
                          max: 2,
                          step: 0.1,
                          prevIcon: "icon-star_small",
                          nextIcon: "icon-star_big"
                        }}
                      />
                    ) : null}
                    {parameterParam.pch_star ? (
                      <ColorColpickComponent
                        {...{
                          classType: "sign-color",
                          colpick_color: parameterParam.pch_col,
                          title: "星标颜色"
                        }}
                      />
                    ) : null}
                    <ChartSelectPlot
                      {...{
                        param: parameterParam,
                        param_name: "parameterParam",
                        name: "p_m",
                        formValueChange: this.formValueChange,
                        selectArr: [1, 0.05, 0.01, 0.001],
                        element_name: "p值筛选"
                      }}
                    />
                    <ChartInputNumberPlot
                      {...{
                        name: "r_m",
                        param_name: "parameterParam",
                        param: parameterParam,
                        element_name: "R值筛选",
                        min: 0,
                        max: 1,
                        step: 0.1,
                        formValueChange: this.formValueChange,
                        placeholder: "取值范围[0-1]，默认值0.6"
                      }}
                    />
                    <ChartInputNumberPlot
                      {...{
                        name: "num_taxa",
                        param_name: "parameterParam",
                        param: parameterParam,
                        element_name: "物种数目",
                        min: 3,
                        step: 1,
                        formValueChange: this.formValueChange,
                        placeholder: "取值范围≥3，默认值50，整数"
                      }}
                    />
                    <ChartRadioComponent
                      {...{
                        param_name: "parameterParam",
                        param: parameterParam,
                        name: "rm_sp",
                        element_name: "未鉴定物种",
                        formValueChange: this.formValueChange,
                        radioArr: [
                          { name: "删除", value: true },
                          { name: "不删除", value: false }
                        ]
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "标签设置",
                  "tagParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartSelectPlot
                      {...{
                        param: tagParam,
                        param_name: "tagParam",
                        name: "tl_cex",
                        formValueChange: this.formValueChange,
                        selectArr: correlation_arr,
                        element_name: "字号"
                      }}
                    />
                    <ColorColpickComponent
                      {...{
                        classType: "tag-color",
                        colpick_color: tagParam.tl_col,
                        isChart: true
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "图例设置",
                  "legendParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <div className="third-title">颜色标签</div>
                    <ChartSelectPlot
                      {...{
                        param: legendParam,
                        param_name: "legendParam",
                        name: "family",
                        formValueChange: this.formValueChange,
                        selectArr: ["sans", "serif", "mono"],
                        element_name: "字体",
                        style: { paddingTop: 0 }
                      }}
                    />
                    <ChartInputNumberPlot
                      {...{
                        param: legendParam,
                        param_name: "legendParam",
                        name: "cl_cex",
                        min: 0,
                        max: 2,
                        step: 0.1,
                        element_name: "字号",
                        formValueChange: this.formValueChange,
                        placeholder: "取值范围[0-1.2]，默认值0.6"
                      }}
                    />
                    <ChartInputNumberPlot
                      {...{
                        param: legendParam,
                        param_name: "legendParam",
                        name: "cl_ratio",
                        min: 0,
                        max: 1,
                        step: 0.1,
                        element_name: "宽度",
                        formValueChange: this.formValueChange,
                        placeholder: "取值范围[0.1-0.4]，默认值0.2"
                      }}
                    />
                  </PanelList>
                )}
              </CollapseContainer>
            </AdjustmentContainer>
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

export default CorHeatmap;
