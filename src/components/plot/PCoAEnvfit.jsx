import React, { Component } from "react";
import { Input, Checkbox, message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer
} from "../common/plotCommon/AdjustmentContainer";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  removeColPickMethod,
  dataReorganization,
  font_list_image,
  setItem,
  getItem,
  removeItem
} from "../../utils/tableMethods";
import {
  coloArr,
  TextStyleComponent,
  TagStyleComponent,
  ChartColorSelect,
  ChartSelectPlotType,
  ChartSelectPlot,
  ChartRadioComponent,
  getTokenFn,
  downloadImgTableOtherArr
} from "../common/analysisCommon/FormComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import Zmage from "react-zmage";

const CheckboxGroup = Checkbox.Group;
const colorsList = coloArr;

const standArr = ["99", "999", "9999"];
const p_adjust_arr = [
  "holm",
  "hochberg",
  "hommel",
  "bonferroni",
  "BH",
  "BY",
  "fdr",
  "none"
];
const color_backup = {
  first_color: "AAAS",
  second_color: "Lancet",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "report",
  sixth_color: "DEF",
  seventh_color: "NPG"
};
const imageTypeArr = [
  {
    icon: "icon-g_scatter_plot",
    selectIcon: "icon-scatter_plot1",
    name: "散点图",
    value: "none"
  },
  {
    icon: "icon-g_group_connection",
    selectIcon: "icon-group_connection",
    name: "按组连线",
    value: "hull"
  },
  {
    icon: "icon-g_confidence_ellipse",
    selectIcon: "icon-confidence_ellipse",
    name: "置信椭圆",
    value: "ellipse"
  }
];

class PCoAEnvfit extends Component {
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
      columns3: [],
      data3: [],
      plot_file_path3: "",
      activeKey: [],
      chartParam: {
        color_tip: "seventh_color",
        color: "NPG",
        plot_type: "none"
      },
      themeParam: {
        main_title: "",
        main_title_font: "serif",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "serif",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_font: "serif",
        x_text_size: "12",
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "serif",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_font: "serif",
        y_text_size: "12",
        y_text_color: "#000000"
      },
      legendParam: {
        legend_title: "",
        legend_title_font: "serif",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "serif",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },
      parameterParam: {
        perm_times: "999",
        p_adjust: "bonferroni",
        scale_v: "1",
        scale_f: "1.8",
        show_factor: true,
        show_label: false,
        confidence_ellipse: "0.95",
        select_group: "",
        select_factor: ""
      },
      checkedList: [],
      indeterminate: false,
      checkAll: true,
      checkedList2: [],
      indeterminate2: false,
      checkAll2: true,
      plainOptions: [],
      plainOptions2: [],
      chartOpen: false
    };
  }

  componentDidMount() {
    if (getItem("PCoAEnvfit")) {
      const plot = getItem("PCoAEnvfit");
      this.setState({
        ...plot,
        updateState: 2,
        project_id: plot.project_id,
        isFactor: !plot.parameterParam.show_factor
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
    let {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      parameterParam,
      legendParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      parameterParam: parameterParam,
      legendParam: legendParam
    };
    handleFetchGet(`${cloudApi.PCoAenvfit}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data;
        let plot_file_path = resource.data_file.path,
          plot_file_path2 = resource.factor_file.path,
          plot_file_path3 = resource.group_file.path;
        let table = dataReorganization(resource.data_file.show_data),
          table2 = dataReorganization(resource.factor_file.show_data),
          table3 = dataReorganization(resource.group_file.show_data);
        let project_path = resource.plot_data.png.preview;

        const download_obj = { png: "", pdf: "", table: "" };
        download_obj.pdf = resource.plot_data.pdf.down_url;
        download_obj.png = resource.plot_data.png.down_url;
        download_obj.table = resource.plot_data.table.down_url;

        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param.chartParam[key] = value;
          }
          if (parameterParam.hasOwnProperty(key)) {
            param.parameterParam[key] = value;
          }
          if (themeParam.hasOwnProperty(key)) {
            param.themeParam[key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param.xaxisParam[key] = value;
          }
          if (yaxisParam.hasOwnProperty(key)) {
            param.yaxisParam[key] = value;
          }
          if (legendParam.hasOwnProperty(key)) {
            param.legendParam[key] = value;
          }
        }

        const checkedList = resource.param_data.select_factor.split(","),
          checkedList2 = resource.param_data.select_group.split(",");

        const first_factor = [...resource.factor_file.show_data[0]];
        first_factor.shift();

        let second_group = [],
          backup_group = [];
        table3.data.forEach(item => {
          backup_group.push(item.Group);
        });
        second_group = [...new Set(backup_group)];

        let indeterminate2, checkAll2, indeterminate, checkAll;
        if (checkedList.length < first_factor.length) {
          indeterminate = true;
          checkAll = false;
        } else {
          indeterminate = false;
          checkAll = true;
        }
        if (checkedList2.length < second_group.length) {
          indeterminate2 = true;
          checkAll2 = false;
        } else {
          indeterminate2 = false;
          checkAll2 = true;
        }
        this.setState(
          {
            ...param,
            isFactor: !param.show_factor,
            checkAll: checkAll,
            checkAll2: checkAll2,
            indeterminate: indeterminate,
            indeterminate2: indeterminate2,
            plainOptions: first_factor,
            plainOptions2: second_group,
            checkedList: checkedList,
            checkedList2: checkedList2,
            plot_file_path: plot_file_path,
            plot_file_path2: plot_file_path2,
            plot_file_path3: plot_file_path3,
            data: table.data,
            columns: table.columns,
            data2: table2.data,
            columns2: table2.columns,
            data3: table3.data,
            columns3: table3.columns,
            project_path: project_path + "?random=" + new Date().toUTCString(),
            chartOpen: true,
            download_obj: download_obj,
            submitState: 1,
            updateState: 2,
            tab: 1,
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
    removeItem("PCoAEnvfit");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.PCoAenvfit).then(res => {
      if (res.data.code === 2000) {
        const data = res.data.data,
          factor_data = res.data.factor,
          group_data = res.data.group;
        const dataSource = dataReorganization(data.show_data),
          factor_show = dataReorganization(factor_data.show_factor),
          group_show = dataReorganization(group_data.show_group);

        const first_factor = [...factor_data.show_factor[0]];
        first_factor.shift();
        const second_group = [];
        group_show.data.forEach(item => {
          second_group.push(item[group_show.columns[1].title]);
        });

        const download_obj = { png: "", pdf: "", table: "" };
        download_obj.pdf = res.data.sample_data.pdf.down_url;
        download_obj.png = res.data.sample_data.png.down_url;
        download_obj.table = res.data.sample_data.table.down_url;

        const { parameterParam } = this.state;
        parameterParam.select_factor = first_factor.toString();
        parameterParam.select_group = [...new Set(second_group)].toString();

        this.setState({
          isFactor: !this.state.parameterParam.show_factor,
          plot_file_path: data.data_path,
          plot_file_path2: factor_data.factor_path,
          plot_file_path3: group_data.group_path,
          columns: dataSource.columns,
          data: dataSource.data,
          error: "",
          columns2: factor_show.columns,
          data2: factor_show.data,
          error2: "",
          columns3: group_show.columns,
          data3: group_show.data,
          error3: "",
          submitState: 0,
          project_path:
            res.data.sample_data.png.preview +
            "?random=" +
            new Date().toUTCString(),
          download_obj: download_obj,

          checkedList: first_factor,
          plainOptions: first_factor,

          checkedList2: [...new Set(second_group)],
          plainOptions2: [...new Set(second_group)],

          parameterParam: parameterParam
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
    if (param == "chartParam") {
      if (name == "color_tip") {
        chartParam.color = color_backup[value];
      }
    }
    this.forceUpdate();
  };

  radioChange = (e, name) => {
    const parameterParam = this.state.parameterParam;
    parameterParam[name] = e;
    this.setState({
      parameterParam: parameterParam,
      isFactor: name === "show_factor" ? !e : this.state.isFactor
    });
  };

  onChange = (checkedList, type) => {
    const { plainOptions2, plainOptions, parameterParam } = this.state;
    if (type) {
      parameterParam.select_group = checkedList.toString();
      this.setState({
        checkedList2: checkedList,
        indeterminate2:
          !!checkedList.length && checkedList.length < plainOptions2.length,
        checkAll2: checkedList.length === plainOptions2.length,
        parameterParam: parameterParam
      });
    } else {
      parameterParam.select_factor = checkedList.toString();
      this.setState({
        checkedList,
        indeterminate:
          !!checkedList.length && checkedList.length < plainOptions.length,
        checkAll: checkedList.length === plainOptions.length,
        parameterParam: parameterParam
      });
    }
  };

  onCheckAllChange = (e, type) => {
    const { plainOptions2, plainOptions, parameterParam } = this.state;
    if (type) {
      parameterParam.select_group = e.target.checked
        ? plainOptions2.toString()
        : "";
      this.setState({
        checkedList2: e.target.checked ? plainOptions2 : [],
        indeterminate2: false,
        checkAll2: e.target.checked,
        parameterParam: parameterParam
      });
    } else {
      parameterParam.select_factor = e.target.checked
        ? plainOptions.toString()
        : "";
      this.setState({
        checkedList: e.target.checked ? plainOptions : [],
        indeterminate: false,
        checkAll: e.target.checked,
        parameterParam: parameterParam
      });
    }
  };

  colorSelectWrap = () => {
    const { themeParam, legendParam, xaxisParam, yaxisParam } = this.state;
    this.colorSelect(themeParam, "main_title_color", ".theme-color");
    this.colorSelect(xaxisParam, "x_title_color", ".xaxis-color");
    this.colorSelect(yaxisParam, "y_title_color", ".yaxis-color");
    this.colorSelect(legendParam, "legend_title_color", ".legend-color");
    this.colorSelect(xaxisParam, "x_text_color", ".xaxis-text-color");
    this.colorSelect(yaxisParam, "y_text_color", ".yaxis-text-color");
    this.colorSelect(legendParam, "legend_text_color", ".legend-text-color");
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
      themeParam,
      parameterParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      plot_file_path,
      plot_file_path2,
      plot_file_path3,
      project_id
    } = this.state;
    params.plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      parameterParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    if (submit) {
      params.data_file = plot_file_path;
      params.factor_file = plot_file_path2;
      params.group_file = plot_file_path3;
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
      plot_file_path3: stateValue.plot_file_path3,
      chartParam: stateValue.chartParam,
      themeParam: stateValue.themeParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      legendParam: stateValue.legendParam,
      parameterParam: stateValue.parameterParam,
      project_id: stateValue.project_id,
      data: stateValue.data,
      columns: stateValue.columns,
      data2: stateValue.data2,
      columns2: stateValue.columns2,
      data3: stateValue.data3,
      columns3: stateValue.columns3,
      submitState: stateValue.submitState,
      project_path: stateValue.project_path,
      checkedList: stateValue.checkedList,
      plainOptions: stateValue.plainOptions,
      checkedList2: stateValue.checkedList2,
      plainOptions2: stateValue.plainOptions2,
      download_obj: stateValue.download_obj,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab
    };
    setItem("PCoAEnvfit", plotparams);
  };

  submitImg = () => {
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.PCoAenvfit, this.paramsFn(true))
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
          download_obj.table = res.data.plot_data.table.down_url;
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
    handleFetchPut(cloudApi.PCoAenvfit, this.paramsFn(false)).then(res => {
      this.setState({
        updateState: 2,
        updateTxt: "更新绘图"
      });
      if (res.data.code === 2000) {
        message.success("更新成功");
        const download_obj = { png: "", pdf: "", table: "" };
        download_obj.pdf = res.data.plot_data.pdf.down_url;
        download_obj.png = res.data.plot_data.png.down_url;
        download_obj.table = res.data.plot_data.table.down_url;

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

  callBackFile = (obj, type, index, originData) => {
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
      if (index == 1) {
        const first_factor = [...originData.show_data[0]];
        first_factor.shift();
        const { parameterParam } = this.state;
        parameterParam.select_factor = first_factor.toString();
        this.setState({
          checkedList: first_factor,
          plainOptions: first_factor,
          parameterParam: parameterParam
        });
      }
      if (index == 2) {
        const second_group = [];
        originData.show_data.forEach((item, index) => {
          second_group.push(index >= 1 ? item[1] : "");
        });
        const { parameterParam } = this.state;
        second_group.shift();
        parameterParam.select_group = [...new Set(second_group)].toString();
        this.setState({
          checkedList2: [...new Set(second_group)],
          plainOptions2: [...new Set(second_group)],
          parameterParam: parameterParam
        });
      }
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
      columns3,
      data3,
      plot_file_path3,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      parameterParam,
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
              <div className="plot-content-img-download">
                <Zmage className="zmage-container" src={project_path} />
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            <ReconstructionMultipleUploadComponent
              tab={tab}
              submitState={submitState}
              uploadFileTile={["数据文件", "因子文件", "分组文件"]}
              args={this.props.args}
              submitImg={this.submitImg}
              callBackFile={this.callBackFile}
              plot_file_path={plot_file_path}
              columns={columns}
              data={data}
              plot_file_path2={plot_file_path2}
              columns2={columns2}
              data2={data2}
              plot_file_path3={plot_file_path3}
              columns3={columns3}
              data3={data3}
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
                        selectList: colorsList,
                        formValueChange: this.formValueChange
                      }}
                    />
                    <ChartSelectPlotType
                      {...{
                        imageTypeArr: imageTypeArr,
                        name: "plot_type",
                        param: chartParam,
                        param_name: "chartParam",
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
                        name: "confidence_ellipse",
                        formValueChange: this.formValueChange,
                        element_name: "椭圆置信度",
                        selectArr: [0.95, 0.9, 0.8, 0.7]
                      }}
                    />
                    <ChartSelectPlot
                      {...{
                        param_name: "parameterParam",
                        param: parameterParam,
                        name: "perm_times",
                        formValueChange: this.formValueChange,
                        element_name: "置换检验次数",
                        selectArr: standArr
                      }}
                    />
                    <ChartSelectPlot
                      {...{
                        param_name: "parameterParam",
                        param: parameterParam,
                        name: "p_adjust",
                        formValueChange: this.formValueChange,
                        element_name: "p值矫正",
                        selectArr: p_adjust_arr
                      }}
                    />
                    <div
                      className="chart-style cancel-border-bottom chart-common-plot"
                      style={{ paddingBottom: 0 }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        长度缩放
                      </div>
                    </div>
                    <div
                      className="chart-color cancel-border-bottom"
                      style={{ paddingBottom: 0 }}
                    >
                      <div
                        className="chart-style-item1"
                        style={{ marginLeft: "50px" }}
                      >
                        因子箭头
                      </div>
                      <Input
                        value={parameterParam.scale_f}
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "scale_f",
                            "parameterParam"
                          )
                        }
                        type="number"
                        max={10}
                        min={0.1}
                        placeholder="默认1.8，取值范围[0,1,10]"
                        className="chart-color-select"
                        style={{ width: "206px", background: "#f5f5f5" }}
                      />
                    </div>
                    <div className="chart-color cancel-border-bottom">
                      <div
                        className="chart-style-item1"
                        style={{ marginLeft: "50px" }}
                      >
                        数值箭头
                      </div>
                      <Input
                        value={parameterParam.scale_v}
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "scale_v",
                            "parameterParam"
                          )
                        }
                        placeholder="默认1，取值范围[0.1,10]"
                        className="chart-color-select"
                        type="number"
                        max={10}
                        min={0.1}
                        style={{ width: "206px", background: "#f5f5f5" }}
                      />
                    </div>
                    <ChartRadioComponent
                      {...{
                        param_name: "parameterParam",
                        param: parameterParam,
                        name: "show_label",
                        element_name: "显示样品名",
                        formValueChange: value => {
                          this.radioChange(value, "show_label");
                        },
                        radioArr: [
                          { name: "是", value: true },
                          { name: "否", value: false }
                        ]
                      }}
                    />
                    <ChartRadioComponent
                      {...{
                        param_name: "parameterParam",
                        param: parameterParam,
                        name: "show_factor",
                        element_name: "显示因子",
                        formValueChange: value => {
                          this.radioChange(value, "show_factor");
                        },
                        radioArr: [
                          { name: "是", value: true },
                          { name: "否", value: false }
                        ]
                      }}
                    />
                    <div className="chart-color cancel-border-bottom chart-common-plot">
                      <div className="chart-style-item1 new-chart-title">
                        对应因子
                      </div>
                      <Checkbox
                        indeterminate={this.state.indeterminate}
                        onChange={value => this.onCheckAllChange(value, false)}
                        checked={this.state.checkAll}
                        disabled={this.state.isFactor}
                      >
                        全部因子
                      </Checkbox>
                    </div>
                    <div
                      className="chart-style-item2-container"
                      style={{ marginLeft: "120px", marginTop: "15px" }}
                    >
                      <CheckboxGroup
                        options={this.state.plainOptions}
                        value={this.state.checkedList}
                        onChange={value => this.onChange(value, false)}
                        disabled={this.state.isFactor}
                      />
                    </div>
                    <div className="chart-color cancel-border-bottom chart-common-plot">
                      <div className="chart-style-item1 new-chart-title">
                        对应分组
                      </div>
                      <Checkbox
                        indeterminate={this.state.indeterminate2}
                        onChange={value => this.onCheckAllChange(value, true)}
                        checked={this.state.checkAll2}
                      >
                        全部分组
                      </Checkbox>
                    </div>
                    <div
                      className="chart-style-item2-container"
                      style={{ marginLeft: "120px", marginTop: "15px" }}
                    >
                      <CheckboxGroup
                        options={this.state.plainOptions2}
                        value={this.state.checkedList2}
                        onChange={value => this.onChange(value, true)}
                      />
                    </div>
                  </PanelList>
                )}

                {PanelContainer(
                  "主标题设置",
                  "themeParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TextStyleComponent
                      {...{
                        param: themeParam,
                        param_name: "themeParam",
                        title: "main_title",
                        title_font: "main_title_font",
                        title_size: "main_title_size",
                        formValueChange: this.formValueChange,
                        classType: "theme-color",
                        color_key: "main_title_color",
                        font_list: font_list_image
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
                    <TextStyleComponent
                      {...{
                        param: xaxisParam,
                        param_name: "xaxisParam",
                        title: "x_title",
                        title_font: "x_title_font",
                        title_size: "x_title_size",
                        formValueChange: this.formValueChange,
                        classType: "xaxis-color",
                        color_key: "x_title_color",
                        font_list: font_list_image
                      }}
                    />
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
                  </PanelList>
                )}

                {PanelContainer(
                  "Y轴设置",
                  "yaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TextStyleComponent
                      {...{
                        param: yaxisParam,
                        param_name: "yaxisParam",
                        title: "y_title",
                        title_font: "y_title_font",
                        title_size: "y_title_size",
                        formValueChange: this.formValueChange,
                        classType: "yaxis-color",
                        color_key: "y_title_color",
                        font_list: font_list_image
                      }}
                    />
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

export default PCoAEnvfit;
