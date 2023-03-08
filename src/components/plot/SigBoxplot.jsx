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
  coloArr,
  TextStyleComponent,
  TagStyleComponent,
  ChartColorSelect,
  ChartSelectPlot,
  getTokenFn,
  downloadImgTableOtherArr,
  InputAddonComponent
} from "../common/analysisCommon/FormComponent";
import {
  removeColPickMethod,
  dataReorganization,
  font_list_image,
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
import { widthPercent60, grid, placeItemsCenter } from "@util/commonData";

const colorsList = coloArr;
const color_backup = {
  first_color: "AAAS",
  second_color: "Lancet",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "report",
  sixth_color: "DEF",
  seventh_color: "NPG"
};
const blurValueObj = {
  box_width: 0.8
};

class SignificanceBoxPlot extends Component {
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

      box_width: 0.8,
      chartParam: {
        color_tip: "seventh_color",
        color: "NPG"
      },
      xaxisParam: {
        x_text_font: "sans",
        x_text_size: "12",
        x_text_color: "#000000",
        x_text_rotate: "0"
      },
      yaxisParam: {
        y_text_font: "sans",
        y_text_size: "12",
        y_text_color: "#000000",
        y_text_rotate: "0"
      },
      legendParam: {
        legend_title: "",
        legend_title_font: "sans",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "sans",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },
      panelParam: {
        strip_title_font: "sans",
        strip_title_size: "12",
        strip_title_color: "#000000"
      },
      chartOpen: false
    };
  }

  componentDidMount() {
    if (getItem("SignificanceBoxPlot")) {
      this.setState({
        updateState: 2,
        ...getItem("SignificanceBoxPlot")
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
    let { chartParam, xaxisParam, yaxisParam, legendParam, panelParam } =
      this.state;
    let param = {
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam,
      panelParam: panelParam
    };
    handleFetchGet(`${cloudApi.SigBoxplot}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data;
        let plot_file_path = resource.data_file.path,
          plot_file_path2 = resource.group_file.path;
        let table = dataReorganization(resource.data_file.show_data),
          table2 = dataReorganization(resource.group_file.show_data);
        let project_path = resource.plot_data.png.preview;

        const download_obj = {};
        for (let key in resource.plot_data) {
          download_obj[key] = resource.plot_data[key].down_url;
        }
        download_obj.table = resource.plot_data.table;
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          for (let items in param) {
            if (param[items].hasOwnProperty(key)) {
              param[items][key] = value;
            }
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
    removeItem("SignificanceBoxPlot");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.SigBoxplot).then(res => {
      if (res.data.code === 2000) {
        const data = res.data.data,
          group_data = res.data.group;
        const dataSource = dataReorganization(data.show_data),
          group_show = dataReorganization(group_data.show_group);

        const download_obj = {};
        for (let key in res.data.sample_data) {
          download_obj[key] = res.data.sample_data[key].down_url;
        }
        download_obj.table = res.data.sample_data.table;

        this.setState({
          plot_file_path: data.data_path,
          plot_file_path2: group_data.group_path,
          columns: dataSource.columns,
          data: dataSource.data,
          columns2: group_show.columns,
          data2: group_show.data,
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
    const { chartParam } = this.state;
    this.state[param][name] = value;
    if (name == "color_tip") {
      chartParam.color = color_backup[value];
    }
    this.forceUpdate();
  };

  colorSelectWrap = () => {
    const { xaxisParam, yaxisParam, legendParam, panelParam } = this.state;
    this.colorSelect(legendParam, "legend_title_color", ".legend-color");
    this.colorSelect(xaxisParam, "x_text_color", ".xaxis-text-color");
    this.colorSelect(yaxisParam, "y_text_color", ".yaxis-text-color");
    this.colorSelect(legendParam, "legend_text_color", ".legend-text-color");
    this.colorSelect(panelParam, "strip_title_color", ".panel-text-color");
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
      xaxisParam,
      yaxisParam,
      legendParam,
      panelParam,
      plot_file_path,
      plot_file_path2,
      project_id,
      box_width
    } = this.state;
    console.log(box_width);

    params.plot_param = Object.assign(
      { box_width },
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      panelParam
    );
    if (submit) {
      params.data_file = plot_file_path;
      params.group_file = plot_file_path2;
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
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      legendParam: stateValue.legendParam,
      panelParam: stateValue.panelParam,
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
    setItem("SignificanceBoxPlot", plotparams);
  };

  submitImg = () => {
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.SigBoxplot, this.paramsFn(true))
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 0,
            updateState: 0
          });
          message.warning(res.data.message);
        } else {
          message.success("绘图成功");
          const download_obj = {};
          for (let key in res.data.plot_data) {
            download_obj[key] = res.data.plot_data[key].down_url;
          }
          download_obj.table = res.data.plot_data.table;
          this.setState(
            {
              project_path:
                res.data.plot_data.png.preview +
                "?random=" +
                new Date().toUTCString(),
              tab: 1,
              chartOpen: true,
              submitState: 1,
              updateState: 2,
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
    handleFetchPut(cloudApi.SigBoxplot, this.paramsFn(false)).then(res => {
      this.setState({
        updateState: 2,
        updateTxt: "更新绘图"
      });
      if (res.data.code === 2000) {
        message.success("更新成功");
        const download_obj = {};
        for (let key in res.data.plot_data) {
          download_obj[key] = res.data.plot_data[key].down_url;
        }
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

  inputChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  blurChange = (value, key) => {
    if (key === "box_width") {
      if (value > 2 || value <= 0) {
        value = 0.8;
      }
    }
    this.setState({
      [key]: value
    });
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
      box_width,
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      panelParam,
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
            <div
              className="plot-content-img-box"
              style={{ ...grid, ...placeItemsCenter }}
            >
              <Zmage src={project_path} style={widthPercent60} />
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            <ReconstructionMultipleUploadComponent
              tab={tab}
              submitState={submitState}
              uploadFileTile={["数据文件", "分组文件"]}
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
                  </PanelList>
                )}

                {PanelContainer(
                  "X轴设置",
                  "xaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TagStyleComponent
                      {...{
                        param: xaxisParam,
                        param_name: "xaxisParam",
                        text_font: "x_text_font",
                        text_size: "x_text_size",
                        formValueChange: this.formValueChange,
                        classType: "xaxis-text-color",
                        color_key: "x_text_color",
                        font_list: font_list_image
                      }}
                    />
                    <ChartSelectPlot
                      {...{
                        param: xaxisParam,
                        param_name: "xaxisParam",
                        name: "x_text_rotate",
                        formValueChange: this.formValueChange,
                        selectArr: ["0", "30", "45", "60", "90"],
                        element_name: "角度",
                        style: { paddingTop: 0 }
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "Y轴设置",
                  "yaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TagStyleComponent
                      {...{
                        param: yaxisParam,
                        param_name: "yaxisParam",
                        text_font: "y_text_font",
                        text_size: "y_text_size",
                        formValueChange: this.formValueChange,
                        classType: "yaxis-text-color",
                        color_key: "y_text_color",
                        font_list: font_list_image
                      }}
                    />
                    <ChartSelectPlot
                      {...{
                        param: yaxisParam,
                        param_name: "yaxisParam",
                        name: "y_text_rotate",
                        formValueChange: this.formValueChange,
                        selectArr: ["0", "30", "45", "60", "90"],
                        element_name: "角度",
                        style: { paddingTop: 0 }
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
                    <TextStyleComponent
                      {...{
                        param: legendParam,
                        param_name: "legendParam",
                        title: "legend_title",
                        title_font: "legend_title_font",
                        title_size: "legend_title_size",
                        formValueChange: this.formValueChange,
                        classType: "legend-color",
                        color_key: "legend_title_color",
                        font_list: font_list_image
                      }}
                    />
                    <TagStyleComponent
                      {...{
                        param: legendParam,
                        param_name: "legendParam",
                        text_font: "legend_text_font",
                        text_size: "legend_text_size",
                        formValueChange: this.formValueChange,
                        classType: "legend-text-color",
                        color_key: "legend_text_color",
                        font_list: font_list_image
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "面板设置",
                  "panelParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <InputAddonComponent
                      {...{
                        labelName: "面板宽度",
                        type: "number",
                        min: 0.01,
                        max: 2.0,
                        step: 0.01,
                        value: box_width,
                        placeholder: "默认值为0.8,取值范围[0.01,2]",
                        inputAddonStyle: {
                          paddingLeft: 0,
                          marginTop: 20
                        },
                        inputStyle: {
                          width: 230,
                          marginLeft: 2
                        },
                        labelNameStyle: {
                          marginRight: 5,
                          display: "block",
                          color: "#666666",
                          width: 86
                        },
                        onChange: e =>
                          this.inputChange(e.target.value, "box_width"),
                        onBlur: e =>
                          this.blurChange(e.target.value, "box_width")
                      }}
                    />
                    <TagStyleComponent
                      {...{
                        param: panelParam,
                        param_name: "panelParam",
                        text_font: "strip_title_font",
                        text_size: "strip_title_size",
                        formValueChange: this.formValueChange,
                        classType: "panel-text-color",
                        color_key: "strip_title_color",
                        font_list: font_list_image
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

export default SignificanceBoxPlot;
