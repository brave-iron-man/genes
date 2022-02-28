import React, { Component } from "react";
import { Select, message, Checkbox, Tooltip } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import {
  AdjustmentListContainer,
  CommonSetList
} from "../common/plotCommon/AdjustmentContainer";
import SortContainerChecked from "../common/analysisCommon/SortContainerChecked";
import arrayMove from "array-move";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  ChartSelectPlot,
  ChartSelectPlotType,
  ColorColpickComponent,
  TextStyleComponent,
  TagStyleComponent,
  ChartRadioComponent,
  ChartSliderInputPlot,
  ChartCheckComponent,
  ChartInputPlot,
  getTokenFn,
  downloadImgArr
} from "../common/analysisCommon/FormComponent";
import { IconFontSymbol, IconFont } from "../common/IconFontComponent";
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
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import Zmage from "react-zmage";

const { Option, OptGroup } = Select;

const imageArr = [
  { img: "plot_line", value: "solid" },
  { img: "plot_spacing", value: "dashed" },
  { img: "plot_dot", value: "dotted" },
  { img: "plot_dot_line", value: "dashdot" }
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

const imageIconArr = [
  {
    icon: "icon-g_clustering",
    selectIcon: "icon-Clustering",
    name: "none",
    value: "none"
  },
  {
    icon: "icon-g_box_point",
    selectIcon: "icon-box_point",
    name: "box",
    value: "box"
  },
  {
    icon: "icon-g_violin_point",
    selectIcon: "icon-a-Violinpoint",
    name: "violin",
    value: "violin"
  }
];

const style_icon = [
  { name: "circle", value: "o", icon: "icon-o" },
  { name: "triangle", value: "^", icon: "icon-T" },
  { name: "square", value: "s", icon: "icon-S" },
  { name: "pentagon", value: "p", icon: "icon-F" },
  { name: "five-pointed star", value: "*", icon: "icon-P" },
  { name: "cross", value: "+", icon: "icon-icon-test" },
  { name: "diamond", value: "d", icon: "icon-L" }
];

const symbolArr = [];

style_icon.forEach(item => {
  let obj = {};
  obj.name = (
    <div style={{ display: "flex", alignItems: "center" }}>
      <IconFont icon={item.icon} style={{ color: "#ccc", fontSize: 18 }} />
      <span style={{ marginLeft: "5px" }}>{item.name}</span>
    </div>
  );
  obj.value = item.value;
  symbolArr.push(obj);
});

class SwarmPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      yunbei_count: 5,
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
      groupState: false,
      dataState: false,
      pointState: false,
      chartParam: {
        common_palette: "tab10",
        theme: "theme_classic",
        orient: "v",
        additional: "none"
      },
      groupParam: {
        scatter_hue_order: [],
        scatter_dodge: false
      },
      dataParam: {
        common_order: []
      },
      pointParam: {
        scatter_size: 6,
        scatter_marker: "o",
        scatter_edgecolor: "#666666",
        scatter_linewidth: 1
      },
      themeParam: {
        title_title: "",
        title_fontfamily: "Arial",
        title_fontsize: 14,
        title_fontcolor: "#000000"
      },
      xaxisParam: {
        xlabel_xlabel: "",
        xlabel_fontfamily: "Arial",
        xlabel_fontsize: 14,
        xlabel_fontcolor: "#000000",
        xticks_fontfamily: "Arial",
        xticks_fontsize: 10,
        xticks_fontcolor: "#000000"
      },
      yaxisParam: {
        ylabel_ylabel: "",
        ylabel_fontfamily: "Arial",
        ylabel_fontsize: 14,
        ylabel_fontcolor: "#000000",
        yticks_fontfamily: "Arial",
        yticks_fontsize: 10,
        yticks_fontcolor: "#000000"
      },
      chartOpen: false,
      group: true,
      checkedList: [],
      plainOptions: [],
      indeterminate: false,
      checkAll: true,
      index: [],
      groupCheckAll: false,

      checkedList2: [],
      plainOptions2: [],
      indeterminate2: false,
      checkAll2: true,
      index2: [],

      columnLength: 0
    };
    this.timeOut = null;
  }

  componentDidMount() {
    if (getItem("SwarmPlot")) {
      this.setState({
        ...getItem("SwarmPlot"),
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
      groupParam,
      dataParam,
      pointParam,
      themeParam,
      xaxisParam,
      yaxisParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      groupParam: groupParam,
      dataParam: dataParam,
      pointParam: pointParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam
    };
    handleFetchGet(`${cloudApi.SwarmPlot}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data;
        let plot_file_path = resource.data_file.path;
        let table = dataReorganization(resource.data_file.show_data);
        let project_path = resource.plot_data.png;
        const download_obj = { png: "", pdf: "", svg: "" };
        download_obj.pdf = resource.plot_data.pdf;
        download_obj.png = resource.plot_data.png;
        download_obj.svg = resource.plot_data.svg;
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param.chartParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (groupParam.hasOwnProperty(key)) {
            param.groupParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (dataParam.hasOwnProperty(key)) {
            param.dataParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (pointParam.hasOwnProperty(key)) {
            param.pointParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (themeParam.hasOwnProperty(key)) {
            param.themeParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (xaxisParam.hasOwnProperty(key)) {
            param.xaxisParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (yaxisParam.hasOwnProperty(key)) {
            param.yaxisParam[key] = value;
          }
        }

        let group = res.data.info.hue.length > 0 ? true : false;
        let groupList = res.data.info.hue,
          dataList = res.data.info.values;
        let plainOptions = [],
          checkedList = [],
          indeterminate,
          checkAll;

        if (group) {
          groupList.forEach(item => {
            let obj1 = {};
            obj1.name = item;
            obj1.checked = true;
            let obj = {};
            obj.name = item;
            plainOptions.push(obj1);
            if (resource.param_data.scatter_hue_order.indexOf(item) >= 0) {
              obj.checked = true;
            } else {
              obj.checked = false;
            }
            checkedList.push(obj);
          });
          indeterminate =
            plainOptions.length == checkedList.length ? true : false;
          checkAll = plainOptions.length == checkedList.length ? true : false;
        }

        let plainOptions2 = [],
          checkedList2 = [],
          indeterminate2,
          checkAll2;

        dataList.forEach(item => {
          let obj1 = {};
          obj1.name = item;
          obj1.checked = true;
          let obj = {};
          obj.name = item;
          plainOptions2.push(obj1);
          if (resource.param_data.common_order.indexOf(item) >= 0) {
            obj.checked = true;
          } else {
            obj.checked = false;
          }
          checkedList2.push(obj);
          indeterminate2 =
            plainOptions2.length == checkedList2.length ? true : false;
          checkAll2 =
            plainOptions2.length == checkedList2.length ? true : false;
        });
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
            project_id: project_id,

            group: group,
            checkedList: checkedList,
            plainOptions: plainOptions,
            groupCheckAll: !group,
            indeterminate: indeterminate,
            checkAll: checkAll,

            checkedList2: checkedList2,
            plainOptions2: plainOptions2,
            indeterminate2: indeterminate2,
            checkAll2: checkAll2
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
    removeItem("SwarmPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet(cloudApi.SwarmPlot).then(res => {
      if (res.data.code === 2000) {
        const data = res.data;
        const dataSource = dataReorganization(data.data_file.show_data);
        const download_obj = { png: "", pdf: "", svg: "" };
        download_obj.pdf = data.plot_data.pdf;
        download_obj.png = data.plot_data.png;
        download_obj.svg = data.plot_data.svg;
        let group = data.info.hue.length > 0 ? true : false;
        let groupList = data.info.hue,
          dataList = data.info.values;
        let scatter_hue_order = [],
          plainOptions = [],
          checkedList = [],
          groupParam = this.state.groupParam;

        if (group) {
          groupList.forEach(item => {
            let obj = {};
            obj.name = item;
            obj.checked = true;
            plainOptions.push(obj);
            checkedList.push(obj);
            scatter_hue_order.push(item);
          });
          groupParam.scatter_hue_order = scatter_hue_order;
        }

        let common_order = [],
          plainOptions2 = [],
          checkedList2 = [],
          dataParam = this.state.dataParam;

        dataList.forEach(item => {
          let obj = {};
          obj.name = item;
          obj.checked = true;
          plainOptions2.push(obj);
          checkedList2.push(obj);
          common_order.push(item);
        });
        dataParam.common_order = common_order;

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
            data.plot_data.png + "?random=" + new Date().toUTCString(),

          group: group,
          checkedList: checkedList,
          plainOptions: plainOptions,
          groupParam: groupParam,
          groupCheckAll: !group,

          checkedList2: checkedList2,
          plainOptions2: plainOptions2,
          dataParam: dataParam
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
    if (name == "type" || name == "additional") {
      this.setState({}, () => {
        this.colorSelectWrap();
      });
    }
  };

  colorSelectWrap = () => {
    const { themeParam, yaxisParam, xaxisParam, pointParam } = this.state;
    this.colorSelect(themeParam, "title_fontcolor", ".theme-color");
    this.colorSelect(xaxisParam, "xlabel_fontcolor", ".xaxis-color");
    this.colorSelect(yaxisParam, "ylabel_fontcolor", ".yaxis-color");
    this.colorSelect(xaxisParam, "xticks_fontcolor", ".xaxis-text-color");
    this.colorSelect(yaxisParam, "yticks_fontcolor", ".yaxis-text-color");
    this.colorSelect(pointParam, "scatter_edgecolor", ".scatter-edgecolor");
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
      groupParam,
      dataParam,
      pointParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      plot_file_path,
      project_id
    } = this.state;
    params.plot_param = Object.assign(
      {},
      chartParam,
      groupParam,
      dataParam,
      pointParam,
      xaxisParam,
      yaxisParam,
      themeParam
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
      groupParam: stateValue.groupParam,
      dataParam: stateValue.dataParam,
      themeParam: stateValue.themeParam,
      pointParam: stateValue.pointParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      project_id: stateValue.project_id,
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_path: stateValue.project_path,
      download_obj: stateValue.download_obj,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen,

      group: stateValue.group,
      checkedList: stateValue.checkedList,
      plainOptions: stateValue.plainOptions,
      groupCheckAll: stateValue.groupCheckAll,
      indeterminate: stateValue.indeterminate,
      checkAll: stateValue.checkAll,

      checkedList2: stateValue.checkedList2,
      plainOptions2: stateValue.plainOptions2,
      indeterminate2: stateValue.indeterminate2,
      checkAll2: stateValue.checkAll2
    };
    setItem("SwarmPlot", plotparams);
  };

  submitImg = () => {
    const { xaxisParam, yaxisParam } = this.state;
    if (!getTokenFn()) {
      this.props.args.showPopup(1);
      return false;
    }
    if (this.state.submitState !== 0) {
      return false;
    }
    let params = this.paramsFn(true);
    params.plot_param.scatter_hue_order = "none";
    params.plot_param.common_order = "none";
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(cloudApi.SwarmPlot, params)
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

          let group = res.data.info.hue.length > 0 ? true : false;
          let groupList = res.data.info.hue,
            dataList = res.data.info.values;
          let scatter_hue_order = [],
            plainOptions = [],
            checkedList = [],
            groupParam = this.state.groupParam;

          if (group) {
            groupList.forEach(item => {
              let obj = {};
              obj.name = item;
              obj.checked = true;
              plainOptions.push(obj);
              checkedList.push(obj);
              scatter_hue_order.push(item);
            });
            groupParam.scatter_hue_order = scatter_hue_order;
          }

          let common_order = [],
            plainOptions2 = [],
            checkedList2 = [],
            dataParam = this.state.dataParam;

          dataList.forEach(item => {
            let obj = {};
            obj.name = item;
            obj.checked = true;
            plainOptions2.push(obj);
            checkedList2.push(obj);
            common_order.push(item);
          });
          dataParam.common_order = common_order;
          xaxisParam.xlabel_xlabel = res.data.info.xlabel;
          yaxisParam.ylabel_ylabel = res.data.info.ylabel;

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
              project_id: res.data.project_id,

              group: group,
              checkedList: checkedList,
              plainOptions: plainOptions,
              groupParam: groupParam,
              groupCheckAll: !group,

              checkedList2: checkedList2,
              plainOptions2: plainOptions2,
              dataParam: dataParam,
              xaxisParam: xaxisParam,
              yaxisParam: yaxisParam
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
    if (this.state.columnLength > 3) {
      message.warning("上传的文件不能大于三列！");
      return false;
    }
    let params = this.paramsFn(false);
    if (params.plot_param.scatter_hue_order.length == 0) {
      message.warning("分组选择不能为空！");
      return false;
    }
    if (params.plot_param.common_order.length == 0) {
      message.warning("数据选择不能为空！");
      return false;
    }
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });

    handleFetchPut(cloudApi.SwarmPlot, params).then(res => {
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
          columnLength: dataSource.columns.length,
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

  checkElementChange = (e, name) => {
    const { checkedList, plainOptions, groupParam } = this.state;
    const checked = e.target.checked;
    let checkedNum = 0,
      checkedArr = [];
    checkedList.forEach(item => {
      if (item.name == name) {
        item.checked = checked;
      }
    });
    checkedList.forEach(item => {
      if (item.checked == true) {
        checkedArr.push(item.name);
      }
    });
    let scatter_hue_order = [];
    checkedList.forEach(item => {
      if (item.checked) {
        scatter_hue_order.push(item.name);
      }
    });
    groupParam.scatter_hue_order = scatter_hue_order;
    checkedNum = checkedArr.length;
    this.setState({
      checkedList: checkedList,
      indeterminate: checkedNum < plainOptions.length,
      checkAll: checkedNum === plainOptions.length,
      groupParam: groupParam
    });
  };

  onCheckAllChange = e => {
    const { checkedList, groupParam } = this.state;
    checkedList.forEach(item => {
      if (e.target.checked) {
        item.checked = true;
      } else {
        item.checked = false;
      }
    });
    let scatter_hue_order = [];
    checkedList.forEach(item => {
      if (item.checked) {
        scatter_hue_order.push(item.name);
      }
    });
    groupParam.scatter_hue_order = scatter_hue_order;
    this.setState({
      checkedList: checkedList,
      checkAll: e.target.checked,
      indeterminate: false,
      groupParam: groupParam
    });
  };

  onSortEnd = ({ oldIndex, newIndex }) => {
    this.setState(
      {
        checkedList: arrayMove(this.state.checkedList, oldIndex, newIndex),
        index: arrayMove(this.state.checkedList, oldIndex, newIndex)
      },
      () => {
        let { checkedList, groupParam } = this.state;
        let scatter_hue_order = [];
        checkedList.forEach(item => {
          if (item.checked) {
            scatter_hue_order.push(item.name);
          }
        });
        groupParam.scatter_hue_order = scatter_hue_order;
        this.setState({
          groupParam: groupParam
        });
      }
    );
  };

  checkElementChange2 = (e, name) => {
    const { checkedList2, plainOptions2, dataParam } = this.state;
    const checked = e.target.checked;
    let checkedNum = 0,
      checkedArr = [];
    checkedList2.forEach(item => {
      if (item.name == name) {
        item.checked = checked;
      }
    });
    checkedList2.forEach(item => {
      if (item.checked == true) {
        checkedArr.push(item.name);
      }
    });
    let common_order = [];
    checkedList2.forEach(item => {
      if (item.checked) {
        common_order.push(item.name);
      }
    });
    dataParam.common_order = common_order;
    checkedNum = checkedArr.length;
    this.setState({
      checkedList2: checkedList2,
      indeterminate2: checkedNum < plainOptions2.length,
      checkAll2: checkedNum === plainOptions2.length,
      dataParam: dataParam
    });
  };

  onCheckAllChange2 = e => {
    const { checkedList2, dataParam } = this.state;
    checkedList2.forEach(item => {
      if (e.target.checked) {
        item.checked = true;
      } else {
        item.checked = false;
      }
    });
    let common_order = [];
    checkedList2.forEach(item => {
      if (item.checked) {
        common_order.push(item.name);
      }
    });
    dataParam.common_order = common_order;
    this.setState({
      checkedList2: checkedList2,
      checkAll2: e.target.checked,
      indeterminate2: false,
      dataParam: dataParam
    });
  };

  onSortEnd2 = ({ oldIndex, newIndex }) => {
    this.setState(
      {
        checkedList2: arrayMove(this.state.checkedList2, oldIndex, newIndex),
        index2: arrayMove(this.state.checkedList2, oldIndex, newIndex)
      },
      () => {
        let { checkedList2, dataParam } = this.state;
        let common_order = [];
        checkedList2.forEach(item => {
          if (item.checked) {
            common_order.push(item.name);
          }
        });
        dataParam.common_order = common_order;
        this.setState({
          dataParam: dataParam
        });
      }
    );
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
      groupParam,
      pointParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      chartOpen,
      chartState,
      groupState,
      dataState,
      pointState,
      themeState,
      xaxisState,
      yaxisState,
      downloadUrl,
      updateState,
      updateTxt,
      group
    } = this.state;

    return (
      <div className="plot flower-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              helpTitle="查看帮助"
              title="分簇散点图"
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
              yunbei_count={this.state.yunbei_count}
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
                    value={chartParam.common_palette}
                    className="chart-color-select new-right-element"
                    onChange={value =>
                      this.formValueChange(
                        value,
                        "common_palette",
                        "chartParam"
                      )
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
                    imageTypeArr: imageIconArr,
                    name: "additional",
                    param: chartParam,
                    param_name: "chartParam",
                    formValueChange: this.formValueChange
                  }}
                />
                <ChartRadioComponent
                  {...{
                    name: "orient",
                    param: chartParam,
                    param_name: "chartParam",
                    element_name: "图表方向",
                    radioArr: [
                      { name: "水平", value: "h" },
                      { name: "垂直", value: "v" }
                    ],
                    formValueChange: this.formValueChange,
                    style: { marginTop: "15px" }
                  }}
                />
                <ChartSelectPlotType
                  {...{
                    imageTypeArr: imageTypeArr,
                    name: "theme",
                    param: chartParam,
                    param_name: "chartParam",
                    formValueChange: this.formValueChange,
                    element_name: "主题类型"
                  }}
                />
              </CommonSetList>
              {chartParam.additional == "none" ? (
                <CommonSetList
                  {...{
                    commonState: groupState,
                    diagramFn: () => {
                      this.diagramFn("groupState");
                    },
                    chartOpen: chartOpen,
                    name: "分组设置"
                  }}
                >
                  <div className="chart-color cancel-border-bottom">
                    <div className="chart-style-item1 new-chart-title">
                      分组选择
                    </div>
                    <Checkbox
                      indeterminate={this.state.indeterminate}
                      onChange={value => this.onCheckAllChange(value)}
                      checked={this.state.checkAll}
                      disabled={this.state.groupCheckAll}
                    >
                      全选
                    </Checkbox>
                    <Tooltip placement="top" title="拖动标签可调整显示顺序">
                      <span>
                        <IconFontSymbol
                          icon="icon-rule"
                          style={{ fontSize: "16px", cursor: "pointer" }}
                        />
                      </span>
                    </Tooltip>
                  </div>
                  {group ? (
                    <div
                      className="chart-style-item2-container"
                      style={{ marginLeft: "95px", marginBottom: "20px" }}
                    >
                      <SortContainerChecked
                        arr={this.state.checkedList}
                        axis="y"
                        onSortEnd={this.onSortEnd}
                        checkElementChange={this.checkElementChange}
                      />
                    </div>
                  ) : (
                    <div
                      className="chart-style-item2-container"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      <IconFontSymbol
                        icon="icon-empty_data"
                        style={{ fontSize: "18px" }}
                      />
                      <span
                        style={{
                          marginLeft: "5px",
                          fontSize: "12px",
                          fontWeight: 500,
                          color: "rgba(0, 0, 0, 0.4)"
                        }}
                      >
                        暂无分组信息
                      </span>
                    </div>
                  )}
                  {group && (
                    <ChartCheckComponent
                      {...{
                        param_name: "groupParam",
                        name: "scatter_dodge",
                        param: groupParam,
                        element_name: "分组展示",
                        check_name: "分离",
                        formValueChange: this.formValueChange
                      }}
                    />
                  )}
                </CommonSetList>
              ) : null}

              <CommonSetList
                {...{
                  commonState: dataState,
                  diagramFn: () => {
                    this.diagramFn("dataState");
                  },
                  chartOpen: chartOpen,
                  name: "数据设置"
                }}
              >
                <div className="chart-color cancel-border-bottom">
                  <div className="chart-style-item1 new-chart-title">
                    数据选择
                  </div>
                  <Checkbox
                    indeterminate={this.state.indeterminate2}
                    onChange={value => this.onCheckAllChange2(value)}
                    checked={this.state.checkAll2}
                  >
                    全选
                  </Checkbox>
                  <Tooltip placement="top" title="拖动标签可调整显示顺序">
                    <span>
                      <IconFontSymbol
                        icon="icon-rule"
                        style={{ fontSize: "16px", cursor: "pointer" }}
                      />
                    </span>
                  </Tooltip>
                </div>

                <div
                  className="chart-style-item2-container"
                  style={{ marginLeft: "95px", marginBottom: "20px" }}
                >
                  <SortContainerChecked
                    arr={this.state.checkedList2}
                    axis="y"
                    onSortEnd={this.onSortEnd2}
                    checkElementChange={this.checkElementChange2}
                  />
                </div>
              </CommonSetList>
              {chartParam.additional == "none" ? (
                <CommonSetList
                  {...{
                    commonState: pointState,
                    diagramFn: () => {
                      this.diagramFn("pointState");
                    },
                    chartOpen: chartOpen,
                    name: "散点设置"
                  }}
                >
                  <div className="third-title tag-common-plot">散点样式</div>
                  <ChartInputPlot
                    {...{
                      param: pointParam,
                      param_name: "pointParam",
                      name: "scatter_size",
                      element_name: "散点大小",
                      placeholder: "取值范围[0-10]",
                      formValueChange: this.formValueChange
                    }}
                  />
                  <ChartSelectPlot
                    {...{
                      param: pointParam,
                      param_name: "pointParam",
                      name: "scatter_marker",
                      element_name: "散点样式",
                      selectArr: symbolArr,
                      formValueChange: this.formValueChange
                    }}
                  />
                  <div className="third-title tag-common-plot">边框样式</div>
                  <ColorColpickComponent
                    {...{
                      classType: "scatter-edgecolor",
                      colpick_color: pointParam.scatter_edgecolor,
                      title: "颜色",
                      style: { marginTop: "15px" }
                    }}
                  />
                  <ChartSliderInputPlot
                    {...{
                      param: pointParam,
                      param_name: "pointParam",
                      name: "scatter_linewidth",
                      element_name: "边线粗细",
                      formValueChange: this.formValueChange,
                      min: 0,
                      max: 5,
                      step: 1
                    }}
                  />
                </CommonSetList>
              ) : null}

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
                    title: "title_title",
                    title_font: "title_fontfamily",
                    title_size: "title_fontsize",
                    formValueChange: this.formValueChange,
                    classType: "theme-color",
                    color_key: "title_fontcolor"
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
                    title: "xlabel_xlabel",
                    title_font: "xlabel_fontfamily",
                    title_size: "xlabel_fontsize",
                    formValueChange: this.formValueChange,
                    classType: "xaxis-color",
                    color_key: "xlabel_fontcolor"
                  }}
                />
                <TagStyleComponent
                  {...{
                    param: xaxisParam,
                    param_name: "xaxisParam",
                    text_font: "xticks_fontfamily",
                    text_size: "xticks_fontsize",
                    formValueChange: this.formValueChange,
                    classType: "xaxis-text-color",
                    color_key: "xticks_fontcolor"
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
                    title: "ylabel_ylabel",
                    title_font: "ylabel_fontfamily",
                    title_size: "ylabel_fontsize",
                    formValueChange: this.formValueChange,
                    classType: "yaxis-color",
                    color_key: "ylabel_fontcolor"
                  }}
                />
                <TagStyleComponent
                  {...{
                    param: yaxisParam,
                    param_name: "yaxisParam",
                    text_font: "yticks_fontfamily",
                    text_size: "yticks_fontsize",
                    formValueChange: this.formValueChange,
                    classType: "yaxis-text-color",
                    color_key: "yticks_fontcolor"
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

export default SwarmPlot;
