import React, { Component } from "react";
import {
  Input,
  Select,
  Checkbox,
  message,
  Radio,
  Menu,
  Dropdown,
  Icon
} from "antd";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileThree from "../common/plotCommon/UploadfileThree";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { coloArr } from "../common/analysisCommon/FormComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
import SelectedIcon from "../common/analysisCommon/SelectedIconComponent";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet,
  LegendSet,
  ParameterSet
} from "../common/plotCommon/SetComponent";
import {
  colorRgb,
  removeColPickMethod,
  dataReorganization
} from "../../utils/tableMethods";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import api from "../../fetch/fetch";
import $ from "jquery";
import Zmage from "react-zmage";
import "../../style/flowerplot";
const { Option } = Select;
const CheckboxGroup = Checkbox.Group;
const colorsList = coloArr;

const maintitleFont = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "微软雅黑", value: "Microsoft Yahei" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];
const maintitleFontsize = [
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20"
];
const standArr = [
  "none",
  "total",
  "max",
  "frequency",
  "normalize",
  "range",
  "rank",
  "standardize",
  "pa",
  "chi.square",
  "hellinger",
  "log"
];

const color_backup = {
  first_color: "Science",
  second_color: "Lancet",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "Report1",
  sixth_color: "Report2",
  seventh_color: "NPG"
};

class RdaAnalysis extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: "",
      submitTxt: "提交绘图",
      updateTxt: "更新绘图",
      tab: -1, //图表切换0：图表数据，1：图表调整
      submitState: 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      updateState: 0, //更新视图0：禁止更新，1：更新中,2：更新
      project_path: "", //图片路径

      cloudFile: false,
      error: "", //文件上传错误
      columns: [], //表格头部
      data: [], //表格内容
      uploadState: false, //文件上传成功true，失败false
      plot_file_path: "", //文件路径
      isFontweight: false,
      downloadUrl: "",
      fileState: 0, //上传文件类型状态1：本地，2：云端，3：示例
      select: false, //上传文件下拉true：显示，false：隐藏

      cloudFile2: false,
      error2: "", //文件上传错误
      columns2: [], //表格头部
      data2: [], //表格内容
      uploadState2: false, //文件上传成功true，失败false
      plot_file_path2: "", //文件路径
      isFontweight2: false,
      downloadUrl2: "",
      fileState2: 0, //上传文件类型状态1：本地，2：云端，3：示例
      select2: false, //上传文件下拉true：显示，false：隐藏

      cloudFile3: false,
      error3: "", //文件上传错误
      columns3: [], //表格头部
      data3: [], //表格内容
      uploadState3: false, //文件上传成功true，失败false
      plot_file_path3: "", //文件路径
      isFontweight3: false,
      downloadUrl3: "",
      fileState3: 0, //上传文件类型状态1：本地，2：云端，3：示例
      select3: false, //上传文件下拉true：显示，false：隐藏

      chartState: false, //图表类型
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      legendState: false,
      parameterState: false,

      chartParam: {
        color_tip: "seventh_color",
        color: "NPG",
        plot_type: "none"
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: "12",
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: "12",
        y_text_color: "#000000"
      },
      legendParam: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },
      parameterParam: {
        stand_species: "none",
        scale_scores: "none",
        show_species: false,
        show_factor: true,
        num_species: "10",
        sort_species: "goodness",
        show_label: false,
        confidence_ellipse: "0.95",
        select_group: "",
        select_factor: ""
      },
      iconSelectedArr: [
        {
          icon: "icon-g_scatter_plot",
          iconActive: "icon-scatter_plot1",
          name: "散点图"
        },
        {
          icon: "icon-g_group_connection",
          iconActive: "icon-group_connection",
          name: "按组连线",
          disabled: false
        },
        {
          icon: "icon-g_confidence_ellipse",
          iconActive: "icon-confidence_ellipse",
          name: "置信椭圆",
          disabled: false
        }
      ],
      selected: [true, false, false],

      timer: null, //定时器
      downloadArr: [
        //下载类型
        {
          suffix: ".pdf",
          name: "flowerplot.pdf",
          type: "application/pdf"
        },
        {
          suffix: ".png",
          name: "flowerplot.png",
          type: "image/png"
        },
        {
          suffix: ".svg",
          name: "flowerplot.svg",
          type: "image/svg+xml"
        }
      ],

      checkedList: [],
      indeterminate: false,
      checkAll: true,

      checkedList2: [],
      indeterminate2: false,
      checkAll2: true,

      plainOptions: [],
      plainOptions2: [],

      is_show_species: false
    };
  }

  componentDidMount() {
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    // 刷新是调用调用原来的数据
    if (storageFn("RdaPlot")) {
      const plot = JSON.parse(storageFn("RdaPlot"));
      const selected = this.state.selected;
      const typeArr = ["none", "hull", "ellipse"];
      typeArr.forEach((item, index) => {
        if (item == plot.chartParam.plot_type) {
          selected[index] = true;
        } else {
          selected[index] = false;
        }
      });
      this.setState({
        chartParam: plot.chartParam,
        themeParam: plot.themeParam,
        xaxisParam: plot.xaxisParam,
        yaxisParam: plot.yaxisParam,
        legendParam: plot.legendParam,
        parameterParam: plot.parameterParam,
        ...plot.submit,
        ...plot.other,
        updateState: 2,
        selected: selected,
        project_id: plot.project_id,
        isFactor: !plot.parameterParam.show_factor,
        is_show_species: plot.parameterParam.show_species
      });
    } else {
      if (this.props.location.state) {
        storageFn("tab", 1);
        this.chartOpen = true;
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
        handleFetchPostJson("/plottool/rda_preview/", {
          project_id: this.props.location.state.project_id
        }).then(res => {
          if (res.data.code === 2000) {
            let resource = res.data;
            let plot_file_path = resource.data_file.path,
              plot_file_path2 = resource.factor_file.path,
              plot_file_path3 = resource.group_file.path;
            let table = dataReorganization(resource.data_file.show_data),
              table2 = dataReorganization(resource.factor_file.show_data),
              table3 = dataReorganization(resource.group_file.show_data);
            let project_path = resource.plot_data.png.preview;

            const download_obj = { png: "", pdf: "" };
            download_obj["pdf"] = resource.plot_data.pdf.down_url;
            download_obj["png"] = resource.plot_data.png.down_url;
            for (let key in resource.param_data) {
              let value = resource.param_data[key];
              if (key == "color_tip" || key == "color" || key == "plot_type") {
                param["chartParam"][key] = value;
              }
              if (
                key == "stand_species" ||
                key == "scale_scores" ||
                key == "show_species" ||
                key == "show_factor" ||
                key == "num_species" ||
                key == "sort_species" ||
                key == "show_label" ||
                key == "confidence_ellipse" ||
                key == "select_group" ||
                key == "select_factor"
              ) {
                param["parameterParam"][key] = value;
              }
              if (key.split("_")[0] == "main") {
                param["themeParam"][key] = value;
              }
              if (key.split("_")[0] == "x") {
                param["xaxisParam"][key] = value;
              }
              if (key.split("_")[0] == "y") {
                param["yaxisParam"][key] = value;
              }
              if (key.split("_")[0] == "legend") {
                param["legendParam"][key] = value;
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

            const selected = this.state.selected;
            const typeArr = ["none", "hull", "ellipse"];
            typeArr.forEach((item, index) => {
              if (item == resource.param_data.plot_type) {
                selected[index] = true;
              } else {
                selected[index] = false;
              }
            });
            this.setState(
              {
                ...param,
                isFactor: !param.show_factor,
                is_show_species: resource.param_data.show_species,
                isFontweight: true,
                isFontweight2: true,
                isFontweight3: true,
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
                project_path: project_path,

                selected: selected,
                download_obj: download_obj,
                submitState: 2,
                updateState: 2,
                tab: 1,
                project_id: this.props.location.state.project_id
              },
              () => {
                this.saveArg();
              }
            );
          }
        });
      } else {
        this.sampleFn(false);
      }
    }
  }

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false,
          submitState: 0,
          plot_file_path: this.props.args.path
        },
        () => {
          this.getShowTable(this.props.args.path, "data_file");
        }
      );
    }

    if (this.state.cloudFile2 && this.props.args.path) {
      this.setState(
        {
          cloudFile2: false,
          submitState: 0,
          plot_file_path2: this.props.args.path
        },
        () => {
          this.getShowTable(this.props.args.path, "factor_file");
        }
      );
    }

    if (this.state.cloudFile3 && this.props.args.path) {
      this.setState(
        {
          cloudFile3: false,
          submitState: 0,
          plot_file_path3: this.props.args.path
        },
        () => {
          this.getShowTable(this.props.args.path, "group_file");
        }
      );
    }
  }

  getShowTable = (path, tips) => {
    handleFetchPostJson("plot/show_file/", { path: path }).then(res => {
      if (res.data.code === 2000) {
        if (tips === "data_file") {
          let data1 = dataReorganization(
            res.data.show_data.length > 51
              ? res.data.show_data.slice(0, 51)
              : res.data.show_data
          );
          this.setState(
            {
              data: data1.data,
              columns: data1.columns,
              error: "文件上传成功",
              uploadState: true,
              isFontweight: true
            },
            () => {
              this.state.timer = setTimeout(() => {
                this.setState({
                  uploadState: false,
                  error: ""
                });
              }, 3000);
            }
          );
        } else if (tips == "factor_file") {
          let data2 = dataReorganization(res.data.show_data);
          this.setState(
            {
              data2: data2.data,
              columns2: data2.columns,
              error2: "文件上传成功",
              uploadState2: true,
              isFontweight2: true
            },
            () => {
              this.state.timer = setTimeout(() => {
                this.setState({
                  uploadState2: false,
                  error2: ""
                });
              }, 3000);
            }
          );
        } else {
          let data3 = dataReorganization(res.data.show_data);
          this.setState(
            {
              data3: data3.data,
              columns3: data3.columns,
              error3: "文件上传成功",
              uploadState3: true,
              isFontweight3: true
            },
            () => {
              this.state.timer = setTimeout(() => {
                this.setState({
                  uploadState3: false,
                  error3: ""
                });
              }, 3000);
            }
          );
        }
      } else {
        message.error(res.data.message);
      }
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    storageDel("tab");
    storageDel("RdaPlot");
    clearTimeout(this.state.timer);
  }

  //示例文件
  sampleFn = isFontweight => {
    handleFetchGet("/plottool/rda_sample/").then(res => {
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
          second_group.push(item.Group);
        });

        const download_obj = { png: "", pdf: "" };
        download_obj["pdf"] = res.data.sample_data.pdf.down_url;
        download_obj["png"] = res.data.sample_data.png.down_url;

        const { parameterParam } = this.state;
        parameterParam["select_factor"] = first_factor.toString();
        parameterParam["select_group"] = [...new Set(second_group)].toString();

        this.setState({
          plot_file_path: data.data_path,
          plot_file_path2: factor_data.factor_path,
          plot_file_path3: group_data.group_path,
          downloadUrl: data.data_path,
          downloadUrl2: factor_data.factor_path,
          downloadUrl3: group_data.group_path,
          isFontweight: isFontweight,
          isFontweight2: isFontweight,
          isFontweight3: isFontweight,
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
          project_path: res.data.sample_data.png.preview,
          download_obj: download_obj,
          isFactor: !this.state.parameterParam.show_factor,
          checkedList: first_factor,
          plainOptions: first_factor,

          checkedList2: [...new Set(second_group)],
          plainOptions2: [...new Set(second_group)],

          parameterParam: parameterParam,
          is_show_species: parameterParam.show_species
        });
      } else {
        this.setState({
          downloadUrl: "",
          downloadUrl2: "",
          downloadUrl3: "",
          error: (res && res.data && res.data.message) || "示例文件出错啦",
          error2: (res && res.data && res.data.message) || "示例文件出错啦",
          error3: (res && res.data && res.data.message) || "示例文件出错啦"
        });
      }
    });
  };

  // 图标数据
  tabFn = index => {
    this.setState({
      tab: index
    });
    storageFn("tab", index.toString());
  };

  //选择上传方式
  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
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

  fileTab2 = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile2: true
      });
    }
    this.setState({
      fileState2: index,
      select2: false
    });
  };

  fileTab3 = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile3: true
      });
    }
    this.setState({
      fileState3: index,
      select3: false
    });
  };

  // 显示上传文件下拉
  showUpload = () => {
    const { select } = this.state;
    this.setState(() => ({
      select: !select,
      error: ""
    }));
  };

  showUpload2 = () => {
    const { select2 } = this.state;
    this.setState(() => ({
      select2: !select2,
      error2: ""
    }));
  };

  showUpload3 = () => {
    const { select3 } = this.state;
    this.setState(() => ({
      select3: !select3,
      error3: ""
    }));
  };

  // 图表调整切换
  diagramFn = name => {
    if (!storageFn("token")) return false;
    const {
      graphState,
      themeState,
      xaxisState,
      yaxisState,
      legendState,
      parameterState
    } = this.state;
    switch (name) {
      case "graph":
        this.setState(() => ({
          graphState: !graphState
        }));
        break;
      case "parameter":
        this.setState(() => ({
          parameterState: !parameterState
        }));
        break;
      case "theme":
        this.setState(() => ({
          themeState: !themeState
        }));
        break;
      case "xaxis":
        this.setState(() => ({
          xaxisState: !xaxisState
        }));
        break;
      case "yaxis":
        this.setState(() => ({
          yaxisState: !yaxisState
        }));
        break;
      case "legend":
        this.setState(() => ({
          legendState: !legendState
        }));
        break;
    }
  };

  formValueChange = (value, name, param, types) => {
    const {
      parameterParam,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    if (param == "parameterParam") {
      parameterParam[name] = value;
    } else if (param == "chartParam") {
      chartParam[name] = value;
    } else if (param == "themeParam") {
      themeParam[name] = value;
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
    } else if (param == "yaxisParam") {
      yaxisParam[name] = value;
    } else {
      legendParam[name] = value;
    }
    this.setState({
      parameterParam: parameterParam,
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    });
  };

  radioChange = (e, name) => {
    const parameterParam = this.state.parameterParam;
    parameterParam[name] = e.target.value;
    let is_show_species;
    if (name == "show_species") {
      is_show_species = e.target.value;
    }
    this.setState({
      parameterParam: parameterParam,
      is_show_species: is_show_species,
      isFactor: name === "show_factor" ? !e.target.value : this.state.isFactor
    });
  };

  // 图表类型
  selectClick = index => {
    let { selected, chartParam } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    if (index == 0) {
      chartParam["plot_type"] = "none";
    } else if (index == 1) {
      chartParam["plot_type"] = "hull";
    } else {
      chartParam["plot_type"] = "ellipse";
    }
    this.setState({
      selected,
      chartParam: chartParam
    });
  };

  onChange = (checkedList, type) => {
    const { plainOptions2, plainOptions, parameterParam } = this.state;
    if (type) {
      parameterParam["select_group"] = checkedList.toString();
      this.setState({
        checkedList2: checkedList,
        indeterminate2:
          !!checkedList.length && checkedList.length < plainOptions2.length,
        checkAll2: checkedList.length === plainOptions2.length,
        parameterParam: parameterParam
      });
    } else {
      parameterParam["select_factor"] = checkedList.toString();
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
      parameterParam["select_group"] = e.target.checked
        ? plainOptions2.toString()
        : "";
      this.setState({
        checkedList2: e.target.checked ? plainOptions2 : [],
        indeterminate2: false,
        checkAll2: e.target.checked,
        parameterParam: parameterParam
      });
    } else {
      parameterParam["select_factor"] = e.target.checked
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
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".legend-color", ".legend-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
    this.colorSelect(".legend-text-color", ".legend-text-color-colpick");
  };

  fixColor = val => {
    if (val == ".theme-color") {
      return colorPrefix(this.state.themeParam.main_title_color);
    } else if (val == ".xaxis-color") {
      return colorPrefix(this.state.xaxisParam.x_title_color);
    } else if (val == ".yaxis-color") {
      return colorPrefix(this.state.yaxisParam.y_title_color);
    } else if (val == ".legend-color") {
      return colorPrefix(this.state.legendParam.legend_title_color);
    } else if (val == ".xaxis-text-color") {
      return colorPrefix(this.state.xaxisParam.x_text_color);
    } else if (val == ".yaxis-text-color") {
      return colorPrefix(this.state.yaxisParam.y_text_color);
    } else {
      return colorPrefix(this.state.legendParam.legend_text_color);
    }
  };

  colorSelect = (val, el) => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        if (val == ".theme-color") {
          themeParam.main_title_color = "#" + hex;
        } else if (val == ".xaxis-color") {
          xaxisParam.x_title_color = "#" + hex;
        } else if (val == ".yaxis-color") {
          yaxisParam.y_title_color = "#" + hex;
        } else if (val == ".legend-color") {
          legendParam.legend_title_color = "#" + hex;
        } else if (val == ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
        } else if (val == ".yaxis-text-color") {
          yaxisParam.y_text_color = "#" + hex;
        } else {
          legendParam.legend_text_color = "#" + hex;
        }
        this.setState({
          themeParam: themeParam,
          xaxisParam: xaxisParam,
          yaxisParam: yaxisParam,
          legendParam: legendParam
        });
        $(el).colpickHide();
      }
    });
  };

  // 花瓣图参数
  paramsFn = () => {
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
      plot_file_path3
    } = this.state;
    chartParam["color"] = color_backup[chartParam.color_tip];
    let plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      parameterParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    params["data_file"] = plot_file_path;
    params["factor_file"] = plot_file_path2;
    params["group_file"] = plot_file_path3;
    params["plot_param"] = plot_param;
    return params;
  };

  //保存参数
  saveArg = () => {
    const {
      data,
      data2,
      data3,
      columns2,
      columns,
      columns3,
      fileState,
      fileState2,
      fileState3,
      graphState,
      themeState,
      xaxisState,
      yaxisState,
      legendState,
      submitState,
      project_path,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      parameterParam,
      plot_file_path,
      plot_file_path2,
      plot_file_path3,
      project_id
    } = this.state;

    var plotparams = {
      submit: {
        plot_file_path: plot_file_path,
        plot_file_path2: plot_file_path2,
        plot_file_path3: plot_file_path3
      },
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam,
      parameterParam: parameterParam,
      project_id: project_id,
      other: {
        data: data,
        columns: columns,
        data2: data2,
        columns2: columns2,
        data3: data3,
        columns3: columns3,
        fileState: fileState,
        fileState2: fileState2,
        fileState3: fileState3,
        graphState: graphState,
        themeState: themeState,
        xaxisState: xaxisState,
        yaxisState: yaxisState,
        legendState: legendState,
        submitState: submitState,
        project_path: project_path
      }
    };
    storageFn("RdaPlot", JSON.stringify(plotparams));
  };

  //提交绘图
  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    }
    this.paramsFn();
    if (this.state.submitState !== 0) {
      return false;
    }
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson("/plottool/rda/", this.paramsFn())
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 0,
            updateState: 0,
            submitTxt: "提交绘图"
          });
          // this.props.args.notifyFn(1, res.data.message);
          message.warning(res.data.message);
        } else {
          message.success("绘图成功");
          const download_obj = { png: "", pdf: "" };
          download_obj["pdf"] = res.data.plot_data.pdf.down_url;
          download_obj["png"] = res.data.plot_data.png.down_url;
          storageFn("tab", 1);
          this.setState(
            {
              project_path: res.data.plot_data.png.preview,
              tab: 1,
              submitState: 2,
              updateState: 2,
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

  // 更新视图
  updateImg = () => {
    const {
      project_id,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      parameterParam
    } = this.state;
    if (!this.state.updateState) {
      return false;
    }
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    const plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      parameterParam
    );
    const params = {};
    params["project_id"] = project_id;
    params["plot_param"] = plot_param;
    handleFetchPostJson("/plottool/rda_update/", params).then(res => {
      this.setState({
        updateState: 2,
        updateTxt: "更新绘图"
      });
      if (res.data.code === 2000) {
        message.success("更新成功");
        const download_obj = { png: "", pdf: "" };
        download_obj["pdf"] = res.data.plot_data.pdf.down_url;
        download_obj["png"] = res.data.plot_data.png.down_url;
        this.setState(
          {
            project_path: res.data.plot_data.png.preview,
            download_obj: download_obj
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        message.success("更新失败");
      }
    });
  };

  downloadButton = value => {
    window.location.href = this.state.download_obj[value];
  };

  render() {
    const {
      tab,
      submitState,
      submitTxt,
      project_path,

      error, //文件上传错误
      columns, //表格头部
      data, //表格内容
      uploadState, //文件上传成功true，失败false
      plot_file_path, //文件路径
      isFontweight,
      downloadUrl,
      fileState,
      select,

      error2,
      columns2,
      data2,
      uploadState2,
      plot_file_path2,
      isFontweight2,
      downloadUrl2,
      fileState2,
      select2,

      error3,
      columns3,
      data3,
      uploadState3,
      plot_file_path3,
      isFontweight3,
      downloadUrl3,
      fileState3,
      select3,

      /*
      
      
      
      
      
      
      */
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      parameterParam
    } = this.state;
    const random = new Date();
    // 本地文件上传
    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.setState({
            error: "文件格式不正确！"
          });
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.setState({
            error: "文件最大不超过2M！"
          });
          return false;
        }
      },
      onError() {
        this.setState({
          error: "文件上传失败"
        });
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage)
          .then(res => {
            if (res.data.code === 2000) {
              let storage =
                res.data.storage.indexOf("M") !== -1
                  ? res.data.storage.replace(/M/, "") / 1024
                  : Number(res.data.storage.replace(/G/, ""));
              let storageAll = Number(res.data.total_storage.replace(/G/, ""));
              if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
                const formData = new FormData();
                formData.append("localfile", file);
                handleFetchPostJson(api.uploadlocal, formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      var data = dataReorganization(res.data.show_data);
                      this.setState(
                        {
                          plot_file_path: res.data.file_save_path,
                          isFontweight: true,
                          columns: data.columns,
                          data: data.data,
                          error: "文件上传成功",
                          submitState: 0,
                          uploadState: true
                        },
                        () => {
                          this.state.timer = setTimeout(() => {
                            this.setState({
                              uploadState: false,
                              error: ""
                            });
                          }, 3000);
                        }
                      );
                    } else {
                      this.setState({
                        res:
                          (res &&
                            res.data &&
                            (res.data.message ||
                              (res.data.non_field_errors &&
                                res.data.non_field_errors[0]))) ||
                          "文件格式有问题，请重新上传！"
                      });
                    }
                  })
                  .catch(onError);
              } else {
                message.error("存储空间已达上限！");
              }
            }
          })
          .catch(() => {
            message.error("网络错误！");
          });
      }
    };

    const uploadProps2 = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.setState({
            error2: "文件格式不正确！"
          });
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.setState({
            error2: "文件最大不超过2M！"
          });
          return false;
        }
      },
      onError() {
        this.setState({
          error2: "文件上传失败"
        });
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage)
          .then(res => {
            if (res.data.code === 2000) {
              let storage =
                res.data.storage.indexOf("M") !== -1
                  ? res.data.storage.replace(/M/, "") / 1024
                  : Number(res.data.storage.replace(/G/, ""));
              let storageAll = Number(res.data.total_storage.replace(/G/, ""));
              if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
                const formData = new FormData();
                formData.append("localfile", file);
                handleFetchPostJson(api.uploadlocal, formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      var data = dataReorganization(res.data.show_data);
                      this.setState(
                        {
                          plot_file_path2: res.data.file_save_path,
                          isFontweight2: true,
                          columns2: data.columns,
                          data2: data.data,
                          error2: "文件上传成功",
                          submitState: 0,
                          uploadState2: true
                        },
                        () => {
                          this.state.timer = setTimeout(() => {
                            this.setState({
                              uploadState2: false,
                              error2: ""
                            });
                          }, 3000);
                        }
                      );
                    } else {
                      this.setState({
                        res:
                          (res &&
                            res.data &&
                            (res.data.message ||
                              (res.data.non_field_errors &&
                                res.data.non_field_errors[0]))) ||
                          "文件格式有问题，请重新上传！"
                      });
                    }
                  })
                  .catch(onError);
              } else {
                message.error("存储空间已达上限！");
              }
            }
          })
          .catch(() => {
            message.error("网络错误！");
          });
      }
    };

    const uploadProps3 = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.setState({
            error3: "文件格式不正确！"
          });
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.setState({
            error3: "文件最大不超过2M！"
          });
          return false;
        }
      },
      onError() {
        this.setState({
          error3: "文件上传失败"
        });
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage)
          .then(res => {
            if (res.data.code === 2000) {
              let storage =
                res.data.storage.indexOf("M") !== -1
                  ? res.data.storage.replace(/M/, "") / 1024
                  : Number(res.data.storage.replace(/G/, ""));
              let storageAll = Number(res.data.total_storage.replace(/G/, ""));
              if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
                const formData = new FormData();
                formData.append("localfile", file);
                handleFetchPostJson(api.uploadlocal, formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      var data = dataReorganization(res.data.show_data);
                      this.setState(
                        {
                          plot_file_path3: res.data.file_save_path,
                          isFontweight3: true,
                          columns3: data.columns,
                          data3: data.data,
                          error3: "文件上传成功",
                          submitState: 0,
                          uploadState3: true
                        },
                        () => {
                          this.state.timer = setTimeout(() => {
                            this.setState({
                              uploadState3: false,
                              error3: ""
                            });
                          }, 3000);
                        }
                      );
                    } else {
                      this.setState({
                        res:
                          (res &&
                            res.data &&
                            (res.data.message ||
                              (res.data.non_field_errors &&
                                res.data.non_field_errors[0]))) ||
                          "文件格式有问题，请重新上传！"
                      });
                    }
                  })
                  .catch(onError);
              } else {
                message.error("存储空间已达上限！");
              }
            }
          })
          .catch(() => {
            message.error("网络错误！");
          });
      }
    };

    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
        <Menu.Item key="pdf">
          <a onClick={() => this.downloadButton("pdf")}>下载 PDF 文件</a>
        </Menu.Item>
      </Menu>
    );
    return (
      <div className="plot flower-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            <div className="title">
              {this.state.updateState ? "RDA冗余分析图" : "RDA冗余分析图示例"}
            </div>
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="plot-content-img-download">
                <Zmage
                  className="zmage-container"
                  src={project_path + "?random=" + random.toUTCString()}
                />
              </div>

              <div className="menu-down-container menu-down-container-other">
                <Dropdown overlay={downMenu} placement="bottomCenter">
                  <Icon
                    type="menu"
                    style={{
                      fontSize: "20px",
                      cursor: "pointer"
                    }}
                  />
                </Dropdown>
              </div>
            </div>
          </div>

          {/* 右侧内容 */}
          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tab} />

            {/* 文件上传 */}

            <UploadfileThree
              tab={tab}
              submitState={submitState}
              submitTxt={submitTxt}
              /*
              
              */
              showUpload={this.showUpload}
              fileTab={this.fileTab}
              showUpload2={this.showUpload2}
              fileTab2={this.fileTab2}
              showUpload3={this.showUpload3}
              fileTab3={this.fileTab3}
              submitImg={this.submitImg}
              /*
              
              */
              plot_file_path={plot_file_path}
              downloadUrl={downloadUrl}
              select={select}
              uploadProps={uploadProps}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={data}
              isFontweight={isFontweight}
              plot_file_path2={plot_file_path2}
              downloadUrl2={downloadUrl2}
              select2={select2}
              uploadProps2={uploadProps2}
              fileState2={fileState2}
              uploadState2={uploadState2}
              error2={error2}
              columns2={columns2}
              data2={data2}
              isFontweight2={isFontweight2}
              plot_file_path3={plot_file_path3}
              downloadUrl3={downloadUrl3}
              select3={select3}
              uploadProps3={uploadProps3}
              fileState3={fileState3}
              uploadState3={uploadState3}
              error3={error3}
              columns3={columns3}
              data3={data3}
              isFontweight3={isFontweight3}
            />

            {/*分界线*/}

            <AdjustmentContainer tab={this.state.tab}>
              <ul className="tab-right-ul">
                {/* 
                  图表设置与详情
                */}
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1">图表颜色</div>
                    <Select
                      value={chartParam.color_tip}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(value, "color_tip", "chartParam")
                      }
                    >
                      {colorsList.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            <span
                              style={{ position: "absolute", top: "-35px" }}
                            >
                              <IconFontSymbol
                                icon={item.icon}
                                style={{ fontSize: "100px" }}
                              />
                            </span>
                            <span style={{ marginRight: "110px" }}></span>
                            {item.name}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>

                  {/* 图表类型 */}
                  <div className="chart-type">
                    <div className="chart-type-item1">图表类型</div>
                    <div className="chart-type-item2">
                      <div className="chart-top form-element">
                        <SelectedIcon
                          selectClick={this.selectClick}
                          selected={this.state.selected}
                          iconSelectedArr={this.state.iconSelectedArr}
                        />
                      </div>
                    </div>
                  </div>
                </ItemListContainer>

                {/*参数调整 */}
                <ParameterSet
                  parameterState={this.state.parameterState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.parameterState}>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1">椭圆置信度</div>
                    <Select
                      value={parameterParam.confidence_ellipse}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "confidence_ellipse",
                          "parameterParam"
                        )
                      }
                    >
                      <Option value="0.95">0.95</Option>
                      <Option value="0.9">0.9</Option>
                      <Option value="0.8">0.8</Option>
                      <Option value="0.7">0.7</Option>
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1">数据标准化</div>
                    <Select
                      value={parameterParam.stand_species}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "stand_species",
                          "parameterParam"
                        )
                      }
                    >
                      {standArr.map(item => (
                        <Option key={item} value={item}>
                          {item}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-color-item1"
                      style={{ width: "70px" }}
                    >
                      得分缩放
                    </div>
                    <Select
                      value={parameterParam.scale_scores}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "scale_scores",
                          "parameterParam"
                        )
                      }
                    >
                      <Option value="none">none</Option>
                      <Option value="sites">sites</Option>
                      <Option value="species">species</Option>
                      <Option value="symmetric">symmetric</Option>
                    </Select>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      显示样品名
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChange(e, "show_label")}
                        value={parameterParam.show_label}
                      >
                        <Radio value={true}>是</Radio>
                        <Radio value={false}>否</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      显示物种
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChange(e, "show_species")}
                        value={parameterParam.show_species}
                      >
                        <Radio value={true}>是</Radio>
                        <Radio value={false}>否</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-color-item1"
                      style={{ width: "70px" }}
                    >
                      排序方法
                    </div>
                    <Select
                      value={parameterParam.sort_species}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "sort_species",
                          "parameterParam"
                        )
                      }
                      disabled={!this.state.is_show_species}
                    >
                      <Option value="goodness">goodness</Option>
                      <Option value="abundance">abundance</Option>
                    </Select>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      物种数量
                    </div>
                    <Input
                      value={parameterParam.num_species}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "num_species",
                          "parameterParam"
                        )
                      }
                      placeholder="默认10，取值范围≥1 的整数"
                      className="chart-color-select"
                      style={{ width: "225px", background: "#f5f5f5" }}
                      disabled={!this.state.is_show_species}
                    />
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      显示因子
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChange(e, "show_factor")}
                        value={parameterParam.show_factor}
                      >
                        <Radio value={true}>是</Radio>
                        <Radio value={false}>否</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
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
                  <div className="chart-style-item2-container">
                    <CheckboxGroup
                      options={this.state.plainOptions}
                      value={this.state.checkedList}
                      onChange={value => this.onChange(value, false)}
                      disabled={this.state.isFactor}
                    />
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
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
                  <div className="chart-style-item2-container">
                    <CheckboxGroup
                      options={this.state.plainOptions2}
                      value={this.state.checkedList2}
                      onChange={value => this.onChange(value, true)}
                    />
                  </div>
                </ItemListContainer>

                {/* 主标题设置 */}
                <ThemeSet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={themeParam.main_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "main_title",
                          "themeParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={themeParam.main_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "main_title_font",
                          "themeParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={themeParam.main_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "main_title_size",
                          "themeParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: themeParam.main_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(themeParam.main_title_color)}
                        </div>
                        <div className="theme-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move theme-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* X轴设置 */}
                <XaxisSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={xaxisParam.x_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "x_title",
                          "xaxisParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={xaxisParam.x_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_font",
                          "xaxisParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={xaxisParam.x_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_size",
                          "xaxisParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: xaxisParam.x_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_title_color)}
                        </div>
                        <div className="xaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={xaxisParam.x_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_text_font",
                          "xaxisParam",
                          "tag"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={xaxisParam.x_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_text_size",
                          "xaxisParam",
                          "tag"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: xaxisParam.x_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_text_color)}
                        </div>
                        <div className="xaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-text-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* Y轴设置 */}
                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={yaxisParam.y_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "y_title",
                          "yaxisParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={yaxisParam.y_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_font",
                          "yaxisParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={yaxisParam.y_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_size",
                          "yaxisParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: yaxisParam.y_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_title_color)}
                        </div>
                        <div className="yaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={yaxisParam.y_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_text_font",
                          "yaxisParam",
                          "tag"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={yaxisParam.y_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_text_size",
                          "yaxisParam",
                          "tag"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: yaxisParam.y_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_text_color)}
                        </div>
                        <div className="yaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-text-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* 图例设置 */}
                <LegendSet
                  legendState={this.state.legendState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.legendState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={legendParam.legend_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "legend_title",
                          "legendParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={legendParam.legend_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_title_font",
                          "legendParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={legendParam.legend_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_title_size",
                          "legendParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: legendParam.legend_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_title_color)}
                        </div>
                        <div className="legend-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={legendParam.legend_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_font",
                          "legendParam",
                          "tag"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={legendParam.legend_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_size",
                          "legendParam",
                          "tag"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: legendParam.legend_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_text_color)}
                        </div>
                        <div className="legend-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-text-color-colpick"></div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
            {/* 更新视图 */}
            {this.state.tab === 1 && (
              <UpdateComponent
                updateImg={this.updateImg}
                updateState={this.state.updateState}
                updateTxt={this.state.updateTxt}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default RdaAnalysis;
