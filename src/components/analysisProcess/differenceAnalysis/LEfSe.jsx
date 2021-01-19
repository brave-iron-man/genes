import React, { Component } from "react";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, message, Menu, Dropdown } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import {
  RadioAnalysisComponent,
  InputAnalysisComponent,
  InputOtherComponent,
  RadioComponent,
  SelectIconColumnComponent,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import { SelectComponent } from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { LEfSe_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponentOther from "../../common/AnalysisSetComponentOther";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import $ from "jquery";
import { history } from "../../../App";
import { number } from "echarts/lib/export";
import { NumberSet } from "../../common/plotCommon/SetComponent";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const exportArr = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  },
  {
    value: "下载 svg",
    type: "svg"
  }
];
const chartList = [
  {
    value: "first_image",
    name: "分类学分支图"
  },
  {
    value: "second_image",
    name: "LDA柱状图"
  }
];
const colorArr = {
  first_color: "AAAS",
  second_color: "Lancet",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "report",
  sixth_color: "DEF",
  seventh_color: "NPG"
};
const long_chapter = "5_comparison/5.5_lefse";
const chapter = "lefse";

class LEfSe extends Component {
  constructor(props) {
    super(props);
    this.state = {
      xls_url: "",
      selectValue: "first_image",
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      treat1: "",
      treat2: "",
      recordValue: "origin",
      newPlan1: true,
      newPlan2: true,
      resultArr1: [],
      resultArr2: [],
      renameArr: [],
      renameVisible: false,
      method: "0",
      lda: "2",
      wilcoxon: "0",
      wilcoxon_test: "1",
      abund_pre: "0",
      calculate: "group",
      isDisplay: false,
      activeKey: "1",
      chartSet_first: {
        color_name: "first_color", //NPG
        level_max: "genus",
        lda: "2",
        abund_aft: "0.05",
        top: "100",
        taxa_italic: "italic"
      },
      themeSet_first: {
        main_title: "",
        main_title_font: "serif",
        main_title_size: "16",
        main_title_color: "#000000",
        subtitle: true,
        subtitle_color: "#000000",
        subtitle_font: "serif",
        subtitle_size: "14"
      },
      legendSet_first: {
        legend_title: "",
        legend_title_font: "serif",
        legend_title_size: "14",
        legend_title_color: "#000000",
        legend_text_font: "serif",
        legend_text_size: "12",
        legend_text_color: "#000000",
        legend_pos: "right",
        legend_title2: "",
        legend_title_font2: "serif",
        legend_title_size2: "14",
        legend_title_color2: "#000000",
        legend_text_font2: "serif",
        legend_text_size2: "12",
        legend_text_color2: "#000000",
        legend_pos2: "right"
      },
      chartSet_second: {
        color_name: "first_color", //NPG
        level_max: "genus",
        lda: "2",
        top: "200",
        taxa_italic: "italic",
        add_grid: true,
        bar_width: 0.8
      },
      themeSet_second: {
        main_title: "",
        main_title_font: "serif",
        main_title_size: "12",
        main_title_color: "#000000",
        subtitle: true,
        subtitle_color: "#000000",
        subtitle_font: "serif",
        subtitle_size: "12"
      },
      xAxisSet: {
        x_text_size: "8",
        x_text_font: "serif",
        x_text_rotate: "0",
        x_text_color: "#000000",
        x_title: "",
        x_title_size: "8",
        x_title_font: "serif",
        x_title_color: "#000000"
      },
      yAxisSet: {
        y_text_size: "8",
        y_text_font: "serif",
        y_text_color: "#000000",
        y_text_rotate: "0",
        y_title: "",
        y_title_size: "8",
        y_title_font: "serif",
        y_title_color: "#000000"
      },
      legendSet_second: {
        legend_title: "",
        legend_title_font: "serif",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "serif",
        legend_text_size: "12",
        legend_text_color: "#000000",
        legend_pos: "right"
      },
      img_data: "",
      png_url: "",
      pdf_url: "",
      svg_url: "",
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      reSet: false,
      drawing: false,
      isFold: false,
      runBool: false,
      delGroup: ""
    };
  }

  componentDidMount() {
    let requestParams = {};
    let { state } = this.props.location;
    if (state && state.state === "successful") {
      this.setState({
        activeKey: "2",
        recordValue: state.name
      });
      requestParams = {
        record: state.name
      };
    }
    this.sequence({
      ...requestParams,
      project_id: this.state.project_id,
      plot_type: this.state.selectValue == "first_image" ? 0 : 1
    });
    this.lefsePubSub = PubSub.subscribe("delRecordTask", (type, data) => {
      requestParams = {};
      let recordParams = "origin";
      let { state } = this.props.location;
      if (data.route !== location.pathname) return;
      // if (data.analysisType === "diversity") {
      if (
        data.operateType === "recordDelete" ||
        data.operateType === "setDelete"
      ) {
        if (state) {
          history.push(location.pathname);
        }
        console.log(this.props);
        return;
      } else if (data.operateType === "taskDelete") {
        if (state && state.state === "successful") {
          history.push(state.route);
        }
        console.log(this.props);
      } else if (data.operateType === "taskRoute") {
        requestParams =
          data.state === "successful"
            ? {
                record: data.name
              }
            : {};
        recordParams = data.state === "successful" ? data.name : "origin";
      }
      this.setState(preState => ({
        recordValue: recordParams,
        activeKey: data.state === "successful" ? "2" : preState.activeKey
      }));
      this.sequence({
        ...requestParams,
        project_id: this.state.project_id,
        plot_type: this.state.selectValue == "first_image" ? 0 : 1
      });
      // }
    });
  }

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.setState({
      searchValue: value,
      dataSource: arr
    });
  };

  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState(
      {
        columns: new_columns
      },
      () => {
        this.searchChange(this.state.searchValue);
      }
    );
  };

  radioChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  inputAnalysisChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  selectChartChangeFirst = (value, obj_name, name) => {
    const { chartSet_first } = this.state;
    if (obj_name === "chartSet_first") {
      chartSet_first[name] = value;
    }
  };

  selectChartChangeSecond = (value, obj_name, name) => {
    const { chartSet_second } = this.state;
    if (obj_name === "chartSet_second") {
      chartSet_second[name] = value;
    }
  };

  inputChartChangeFirst = (value, obj_name, name) => {
    const { chartSet_first, themeSet_first, legendSet_first } = this.state;
    if (obj_name === "themeSet_first") {
      themeSet_first[name] = value;
    } else if (obj_name === "chartSet_first") {
      chartSet_first[name] = value;
    } else {
      legendSet_first[name] = value;
    }
    this.setState({
      chartSet_first: chartSet_first,
      themeSet_first: themeSet_first,
      legendSet_first: legendSet_first
    });
  };

  inputChartChangeSecond = (value, obj_name, name) => {
    const { chartSet_second, themeSet_second, legendSet_second } = this.state;
    if (obj_name === "themeSet_second") {
      themeSet_second[name] = value;
    } else if (obj_name === "chartSet_second") {
      chartSet_second[name] = value;
    } else {
      legendSet_second[name] = value;
    }
    this.setState({
      chartSet_second: chartSet_second,
      themeSet_second: themeSet_second,
      legendSet_second: legendSet_second
    });
  };

  radioChartChangeFirst = value => {
    const chartSet_first = this.state.chartSet_first;
    chartSet_first["taxa_italic"] = value;
    this.setState({
      chartSet_first: chartSet_first
    });
  };

  radioChartChangeSecond = value => {
    const chartSet_second = this.state.chartSet_second;
    chartSet_second["taxa_italic"] = value;
    this.setState({
      chartSet_second: chartSet_second
    });
  };

  radioChartChangeFirstTheme = (name, value) => {
    const themeSet_first = this.state.themeSet_first;
    themeSet_first[name] = value;
    this.setState({
      themeSet_first: themeSet_first
    });
  };

  radioChartChangeSecondTheme = (name, value) => {
    const themeSet_second = this.state.themeSet_second;
    themeSet_second[name] = value;
    this.setState({
      themeSet_second: themeSet_second
    });
  };

  radioChartChangeFirstLegend = (name, value) => {
    const legendSet_first = this.state.legendSet_first;
    legendSet_first[name] = value;
    this.setState({
      legendSet_first: legendSet_first
    });
  };

  radioChartChangeSecondLegend = (name, value) => {
    const legendSet_second = this.state.legendSet_second;
    legendSet_second[name] = value;
    this.setState({
      legendSet_second: legendSet_second
    });
  };

  selecteOtherChangeFirst = (value, type, obj_name, style) => {
    const { themeSet_first, legendSet_first } = this.state;
    if (obj_name === "themeSet_first") {
      if (style === "title") {
        if (type === "font") {
          themeSet_first["main_title_font"] = value;
        } else {
          themeSet_first["main_title_size"] = value;
        }
      } else {
        if (type === "font") {
          themeSet_first["subtitle_font"] = value;
        } else {
          themeSet_first["subtitle_size"] = value;
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet_first["legend_title_font"] = value;
        } else {
          legendSet_first["legend_title_size"] = value;
        }
      } else {
        if (type === "font") {
          legendSet_first["legend_text_font"] = value;
        } else {
          legendSet_first["legend_text_size"] = value;
        }
      }
    }
  };

  selecteOtherChangeSecond = (value, type, obj_name, style) => {
    const { themeSet_second, legendSet_second } = this.state;
    if (obj_name === "themeSet_second") {
      if (style === "title") {
        if (type === "font") {
          themeSet_second["main_title_font"] = value;
        } else {
          themeSet_second["main_title_size"] = value;
        }
      } else {
        if (type === "font") {
          themeSet_second["subtitle_font"] = value;
        } else {
          themeSet_second["subtitle_size"] = value;
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet_second["legend_title_font"] = value;
        } else {
          legendSet_second["legend_title_size"] = value;
        }
      } else {
        if (type === "font") {
          legendSet_second["legend_text_font"] = value;
        } else {
          legendSet_second["legend_text_size"] = value;
        }
      }
    }
  };

  inputChartChange = (value, obj_name, name) => {
    const { xAxisSet, yAxisSet } = this.state;
    if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else {
      yAxisSet[name] = value;
    }
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { xAxisSet, yAxisSet } = this.state;
    if (obj_name === "xAxisSet") {
      if (style === "title") {
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
        } else {
          xAxisSet["x_title_size"] = value;
        }
      } else {
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
        } else {
          xAxisSet["x_text_size"] = value;
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
        } else {
          yAxisSet["y_title_size"] = value;
        }
      } else {
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
        } else {
          yAxisSet["y_text_size"] = value;
        }
      }
    }
  };

  bindColpickMethodsFirst = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet_first, legendSet_first } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet_first") {
          themeSet_first[name] = `#${hex}`;
        } else {
          legendSet_first[name] = `#${hex}`;
        }
        this.setState({
          themeSet_first: themeSet_first,
          legendSet_first: legendSet_first
        });
        $(el).colpickHide();
      }
    });
  };

  bindColpickMethodsSecond = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet_second, legendSet_second } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet_second") {
          themeSet_second[name] = `#${hex}`;
        } else {
          legendSet_second[name] = `#${hex}`;
        }
        this.setState({
          themeSet_seocnd: themeSet_second,
          legendSet_second: legendSet_second
        });
        $(el).colpickHide();
      }
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { xAxisSet, yAxisSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
        } else {
          yAxisSet[name] = `#${hex}`;
        }
        this.setState({
          xAxisSet: xAxisSet,
          yAxisSet: yAxisSet
        });
        $(el).colpickHide();
      }
    });
  };

  collapseChangeFirst = key => {
    if (key.includes("themeSet_first")) {
      this.setState({}, () => {
        this.bindColpickMethodsFirst(
          "#color-button-first",
          "themeSet_first",
          "main_title_color"
        );
        this.bindColpickMethodsFirst(
          "#color-sub-button-first",
          "themeSet_first",
          "subtitle_color"
        );
      });
    }

    if (key.includes("legendSet_first")) {
      this.setState({}, () => {
        this.bindColpickMethodsFirst(
          "#color-button-legend-title-first",
          "legendSet_first",
          "legend_title_color"
        );
        this.bindColpickMethodsFirst(
          "#color-button-legend-text-first",
          "legendSet_first",
          "legend_text_color"
        );
        this.bindColpickMethodsFirst(
          "#color-button-legend-title-first2",
          "legendSet_first",
          "legend_title_color2"
        );
        this.bindColpickMethodsFirst(
          "#color-button-legend-text-first2",
          "legendSet_first",
          "legend_text_color2"
        );
      });
    }
  };

  collapseChangeSecond = key => {
    if (key.includes("themeSet_second")) {
      this.setState({}, () => {
        this.bindColpickMethodsSecond(
          "#color-button-second",
          "themeSet_second",
          "main_title_color"
        );
        this.bindColpickMethodsSecond(
          "#color-sub-button-second",
          "themeSet_second",
          "subtitle_color"
        );
      });
    }
    if (key.includes("legendSet_second")) {
      this.setState({}, () => {
        this.bindColpickMethodsSecond(
          "#color-button-legend-title-second",
          "legendSet_second",
          "legend_title_color"
        );
        this.bindColpickMethodsSecond(
          "#color-button-legend-text-second",
          "legendSet_second",
          "legend_text_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-xAxis-title",
          "xAxisSet",
          "x_title_color"
        );
        this.bindColpickMethods(
          "#color-button-xAxis-text",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-yAxis-title",
          "yAxisSet",
          "y_title_color"
        );
        this.bindColpickMethods(
          "#color-button-yAxis-text",
          "yAxisSet",
          "y_text_color"
        );
      });
    }
  };

  selectChartChange = (value, obj_name, name) => {
    const { xAxisSet, yAxisSet } = this.state;
    if (obj_name === "yAxisSet") {
      yAxisSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.lefsePubSub);
  }

  chartTypeChange = value => {
    this.setState({
      selectValue: value
    });
    if (this.state.recordValue === "origin") {
      this.sequence({
        project_id: this.state.project_id,
        plot_type: value === "first_image" ? 0 : 1
      });
    } else {
      this.sequence({
        project_id: this.state.project_id,
        plot_type: value === "first_image" ? 0 : 1,
        record: this.state.recordValue
      });
    }
  };

  submitClick = () => {
    let smap1 = [],
      smap2 = [];
    let {
      treat1,
      treat2,
      resultArr1,
      resultArr2,
      method,
      lda,
      wilcoxon,
      wilcoxon_test,
      abund_pre,
      calculate,
      chartSet_first,
      themeSet_first,
      legendSet_first,
      chartSet_second,
      themeSet_second,
      xAxisSet,
      yAxisSet,
      legendSet_second,
      isDisplay,
      runBool
    } = this.state;
    if (runBool) return;
    chartSet_first["lda"] = lda;
    chartSet_second["lda"] = lda;
    let arr1 = [],
      arr2 = [];
    if (resultArr1 !== undefined) {
      arr1 = [...JSON.parse(JSON.stringify(resultArr1))];
    }
    if (resultArr2 !== undefined) {
      arr2 = [...JSON.parse(JSON.stringify(resultArr2))];
    }
    let jmap;
    if (isDisplay) {
      jmap = {
        treat1: treat1,
        treat2: treat2,
        arr1: resultArr1,
        arr2: resultArr2,
        method: method,
        lda: lda,
        wilcoxon: wilcoxon,
        wilcoxon_test: wilcoxon_test,
        abund_pre: abund_pre,
        calculate: calculate
      };
    } else {
      jmap = {
        treat1: treat1,
        arr1: resultArr1,
        method: method,
        lda: lda,
        wilcoxon: wilcoxon,
        wilcoxon_test: wilcoxon_test,
        abund_pre: abund_pre,
        calculate: calculate
      };
    }

    arr1 = arr1.filter(item => item.status === true);
    arr1.forEach(item => {
      item.list.forEach(val => {
        if (val.status) {
          smap1.push(val.value);
        }
      });
    });

    arr2 = arr2.filter(item => item.status === true);
    arr2.forEach(item => {
      item.list.forEach(val => {
        if (val.status) {
          smap2.push(val.value);
        }
      });
    });

    if (isDisplay) {
      const group1 = [],
        group2 = [];
      const newLength1 = [],
        newLength2 = [];
      const backup1 = [],
        backup2 = [];
      resultArr1.forEach(item => {
        if (item.status) {
          group1.push(item.group);
          let length1 = [];
          item.list.forEach(data => {
            if (data.status) {
              length1.push(data.value);
              backup1.push(data.value);
            }
          });
          newLength1.push(length1.length);
        }
      });
      resultArr2.forEach(item => {
        if (item.status) {
          group2.push(item.group);
          let length2 = [];
          item.list.forEach(data => {
            if (data.status) {
              length2.push(data.value);
              backup2.push(data.value);
            }
          });
          newLength2.push(length2.length);
        }
      });

      const first = newLength1.every(item => {
        return item >= 3;
      });
      const second = newLength2.every(item => {
        return item >= 3;
      });

      let isTrue = [];
      backup1.forEach(item => {
        if (backup2.indexOf(item) < 0) {
          isTrue.push(false);
        } else {
          isTrue.push(true);
        }
      });

      let isGroupName = [];
      group1.forEach(item => {
        if (group2.indexOf(item) < 0) {
          isGroupName.push(false);
        } else {
          isGroupName.push(true);
        }
      });

      if (treat1 === treat2) {
        message.warn("一级分组与二级分组不能选择相同的分组");
        return false;
      }
      if (isGroupName.indexOf(true) >= 0) {
        message.warn("一级分组与二级分组分组方案对应的组名不能含有相同的");
        return false;
      }
      if (group1.length < 2 || group2.length < 2) {
        message.warn("一级分组与二级分组每组的分组数必须≥2");
        return false;
      }
      if (!first || !second) {
        message.warn("一级分组与二级分组每个组里面的样品数目都要≥3");
      }
      if (backup1.length !== backup2.length) {
        message.warn("一级分组与二级分组里面的样品种类要完全一致");
        return false;
      }
      if (backup1.length === backup2.length) {
        if (isTrue.indexOf(false) >= 0) {
          message.warn("一级分组与二级分组里面的样品种类要完全一致");
          return false;
        }
      }
    }

    const chartSetBack_up_second = { ...chartSet_second };
    chartSetBack_up_second["color_name"] =
      colorArr[chartSet_second["color_name"]];
    const bar_plot = Object.assign(
      {},
      chartSetBack_up_second,
      themeSet_second,
      xAxisSet,
      yAxisSet,
      legendSet_second
    );

    const chartSetBack_up_first = { ...chartSet_first };
    chartSetBack_up_first["color_name"] =
      colorArr[chartSet_first["color_name"]];
    const branch_plot = Object.assign(
      {},
      chartSetBack_up_first,
      themeSet_first,
      legendSet_first
    );
    let params;
    if (isDisplay) {
      params = {
        project_id: this.state.project_id,
        chapter: chapter,
        map: treat1,
        map2: treat2,
        map_detail: smap1,
        map_detail2: smap2,
        jmap: jmap,
        method: method,
        lda: lda,
        wilcoxon: wilcoxon,
        wilcoxon_test: wilcoxon_test,
        abund_pre: abund_pre,
        calculate: calculate,
        plot_data: {
          bar_plot: bar_plot,
          branch_plot: branch_plot
        }
      };
    } else {
      params = {
        project_id: this.state.project_id,
        chapter: chapter,
        map: treat1,
        map_detail: smap1,
        jmap: jmap,
        method: method,
        lda: lda,
        wilcoxon: wilcoxon,
        wilcoxon_test: wilcoxon_test,
        abund_pre: abund_pre,
        calculate: calculate,
        plot_data: {
          bar_plot: bar_plot,
          branch_plot: branch_plot
        }
      };
    }
    this.setState({
      runBool: true
    });
    handleFetchPostJson("imdiv/lefse/", params)
      .then(res => {
        if (res && res.data.code === 2000) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "diversity"
          });
          let index = store
            .getState()
            .paramData.param_record.findIndex(
              (item, i) => item.record === res.data.rnumber
            );
          if (
            res.data.is_async ||
            (res.data.is_async !== false && index === -1)
          ) {
            message.success(
              `分析任务已提交,请稍后选择刷新,记录号为：${res.data.rnumber}`
            );
          } else {
            this.setState({
              recordValue: res.data.rnumber
            });
            message.success(`分析成功！记录号为：${res.data.rnumber}`);
            this.sequence(
              {
                project_id: this.state.project_id,
                record: res.data.rnumber
              },
              "run"
            );
          }
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.warning(res.data.message);
        }
        this.setState({
          runBool: false
        });
      })
      .catch(err => {
        this.setState({
          runBool: false
        });
      });
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("imdiv/lefse_record/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        const xls_data = res.data.result.xls_data;
        const originalResponse = dataReorganization(xls_data);
        this.setState(
          {
            img_data: res.data.result.img_data + `?key=${new Date().getTime()}`,
            png_url: res.data.result.png_url,
            pdf_url: res.data.result.pdf_url,
            svg_url: res.data.result.svg_url,
            xls_url: res.data.result.xls_url,
            reSet: true,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            activeKey: "2",
            method: res.data.method,
            lda: res.data.lda,
            wilcoxon: res.data.wilcoxon,
            wilcoxon_test: res.data.wilcoxon_test,
            abund_pre: res.data.abund_pre,
            calculate: res.data.calculate,
            isDisplay:
              Object.prototype.toString.call(res.data.treat_detail) ===
              "[object Array]"
                ? false
                : res.data.treat_detail.arr2
                ? true
                : false
          },
          () => {
            this.setState({
              reSet: false
            });
          }
        );
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        message.warning(res.data.message);
      }
      this.setState({
        loading: false
      });
    });
  };

  // 保留分析设置参数
  saveAnalysisSet1 = params => {
    if (!params) return;
    let { arr, ...other } = params;
    if (arr) {
      this.setState({
        ...other,
        resultArr1: arr,
        treat1: params.treat
      });
    } else {
      this.setState({
        ...other,
        resultArr1: params.arr1,
        treat1: params.treat1
      });
    }
  };

  saveAnalysisSet2 = params => {
    if (!params) return;
    let { arr, ...other } = params;
    if (arr) {
      this.setState({
        ...other,
        resultArr2: arr,
        treat2: params.treat
      });
    } else {
      this.setState({
        ...other,
        resultArr2: params.arr2,
        treat2: params.treat2
      });
    }
  };

  // 分析记录
  recordSelect = value => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.state.recordValue = value;
    params["plot_type"] = this.state.selectValue == "first_image" ? 0 : 1;
    this.sequence(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    window.location.href = this.state[`${type}_url`];
  };

  createPlan1 = () => {
    this.setState(state => ({
      newPlan1: state.newPlan1 ? false : true
    }));
  };

  createPlan2 = () => {
    this.setState(state => ({
      newPlan2: state.newPlan2 ? false : true
    }));
  };

  updateChart = () => {
    const {
      chartSet_first,
      chartSet_second,
      themeSet_first,
      themeSet_second,
      xAxisSet,
      yAxisSet,
      legendSet_first,
      legendSet_second,
      project_id,
      recordValue,
      selectValue,
      lda
    } = this.state;

    const chartSetBack_up_second = { ...chartSet_second };
    chartSetBack_up_second["color_name"] =
      colorArr[chartSet_second["color_name"]];
    const bar_plot = Object.assign(
      {},
      chartSetBack_up_second,
      themeSet_second,
      xAxisSet,
      yAxisSet,
      legendSet_second
    );

    const chartSetBack_up_first = { ...chartSet_first };
    chartSetBack_up_first["color_name"] =
      colorArr[chartSet_first["color_name"]];
    const branch_plot = Object.assign(
      {},
      chartSetBack_up_first,
      themeSet_first,
      legendSet_first
    );

    let params;
    if (selectValue == "first_image") {
      params = {
        project_id: project_id,
        record: recordValue === "origin" ? null : recordValue,
        plot_data: {
          branch_plot: branch_plot
        }
      };
      if (Number(lda) > Number(chartSet_first.lda)) {
        message.warning("此处LDA阈值必须大于等于分析设置中的LDA阈值");
        return false;
      }
    } else {
      params = {
        project_id: project_id,
        record:
          this.state.recordValue === "origin" ? null : this.state.recordValue,
        plot_data: {
          bar_plot: bar_plot
        }
      };
      if (Number(lda) > Number(chartSet_second.lda)) {
        message.warning("此处LDA阈值必须大于等于分析设置中的LDA阈值");
        return false;
      }
    }

    handleFetchPostJson("imdiv/lefse_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        message.success(
          `更新绘图已提交,请稍后选择刷新,记录号为：${
            res.data.rnumber === null ? "origin" : res.data.rnumber
          }`
        );
        PubSub.publish("delRecordAnalysis", {
          analysisType: "diversity"
        });
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        message.warning(res.data.message);
      }
    });
  };

  storageButton = () => {
    const { project_id, recordValue, img_data } = this.state;
    const params = {
      project_info: {
        project_id: project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      args_info: img_data,
      method: "add_img"
    };
    storageRequest(params);
  };

  // 删除分组
  delGroupFn = value => {
    let params = {
      project_id: this.state.project_id,
      plot_type: this.state.selectValue == "first_image" ? 0 : 1
    };
    this.setState({
      delGroup: value
    });
    this.sequence(params);
  };
  render() {
    const {
      chartSet_first,
      themeSet_first,
      legendSet_first,
      chartSet_second,
      themeSet_second,
      xAxisSet,
      yAxisSet,
      legendSet_second,
      newPlan1,
      newPlan2,
      recordValue,
      renameVisible,
      renameArr,
      selectValue,
      method,
      lda,
      wilcoxon,
      wilcoxon_test,
      abund_pre,
      calculate,
      isDisplay,
      img_data,
      dataSource,
      columns,
      loading,
      plainOptions,
      runBool,
      delGroup
    } = this.state;

    const menuChart = (
      <Menu>
        {chartList.map((item, index) => (
          <Menu.Item key={item.value}>
            <div
              style={{
                textAlign: "center",
                color: selectValue === item.value ? "#1d6af2" : "inherit"
              }}
              onClick={e => this.chartTypeChange(item.value)}
            >
              {item.name}
            </div>
          </Menu.Item>
        ))}
      </Menu>
    );

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="LEfSe分析"
          // detail={{ ...this.props.param_data.callbackParams }}
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    图(Figures)
                  </span>
                }
                key="firstTab"
              >
                <div style={{ marginBottom: "15px", position: "relative" }}>
                  <AnalysisRecordComponent
                    {...{
                      delGroup,
                      refresh: true,
                      spinTime: 1000,
                      long_chapter: long_chapter,
                      chapter: chapter,
                      // newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      renameVisible,
                      renameArr,
                      rename: false,
                      qzv: false,
                      analysisType: "diversity",
                      reload: () => {
                        let params = {};
                        params["project_id"] = this.state.project_id;
                        params["record"] =
                          recordValue === "origin" ? null : recordValue;
                        params["plot_type"] =
                          this.state.selectValue == "first_image" ? 0 : 1;
                        this.sequence(params, "reload");
                      }
                    }}
                  />
                  <Dropdown
                    trigger={["click"]}
                    overlay={menuChart}
                    placement="bottomCenter"
                    getPopupContainer={() => {
                      return document.getElementById("asvOtu-chart");
                    }}
                  >
                    <div
                      id="asvOtu-chart"
                      style={{
                        position: "absolute",
                        top: 0,
                        right: 105,
                        borderRadius: 2,
                        background: "rgb(240, 240, 240)",
                        display: "flex",
                        alignItems: "center",
                        height: 32,
                        width: 100,
                        justifyContent: "center",
                        cursor: "pointer"
                      }}
                    >
                      <IconFont
                        icon="icon-image"
                        style={{ marginRight: "5px" }}
                      />
                      <span>图表切换</span>
                      <Icon
                        type="down"
                        style={{ marginBottom: -3, fontSize: 12 }}
                      />
                    </div>
                  </Dropdown>
                </div>
                <div className="project-overview image-chart-container">
                  {this.state.selectValue ? (
                    <Zmage
                      src={img_data}
                      style={{ width: "90%", marginTop: "50px" }}
                    />
                  ) : (
                    <Zmage src={img_data} style={{ width: "90%" }} />
                  )}
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-g_form"
                      style={{ marginRight: "5px" }}
                    />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="LEfSe分析表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    downloadOptions={[
                      {
                        down_format: "xls",
                        down_url: this.state.xls_url
                      }
                    ]}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={this.state.isFold}
              foldCallBack={this.foldCallBack}
            />
            <Tabs
              activeKey={this.state.activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={LEfSe_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponentOther
                      {...{
                        newPlan: newPlan1,
                        chapter: chapter,
                        createPlan: this.createPlan1,
                        long_chapter: long_chapter,
                        project_id: this.state.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet1,
                        isFirst: true,
                        delGroupFn: this.delGroupFn
                      }}
                    />
                    <RadioAnalysisComponent
                      labelName="添加二级分组"
                      radioValue={isDisplay}
                      radioList={[
                        { value: true, name: "是" },
                        {
                          value: false,
                          name: "否"
                        }
                      ]}
                      radioChange={value => {
                        this.radioChange("isDisplay", value);
                      }}
                      isValue={true}
                      tipContents="可选择设置二级分组，即一级分组的子分组，也可不设置；详见分析介绍界面"
                    />
                    {isDisplay && (
                      <div className="lefse-content">
                        <AnalysisSetComponentOther
                          {...{
                            newPlan: newPlan2,
                            chapter: chapter,
                            createPlan: this.createPlan2,
                            long_chapter: long_chapter,
                            project_id: this.state.project_id,
                            recordValue: recordValue,
                            saveAnalysisSet: this.saveAnalysisSet2,
                            tag: true,
                            isSecond: true
                          }}
                        />
                      </div>
                    )}
                    <RadioAnalysisComponent
                      labelName="比较策略"
                      radioValue={method}
                      radioList={[
                        { value: "0", name: "one-against-all" },
                        {
                          value: "1",
                          name: "all-against-all"
                        }
                      ]}
                      radioChange={value => {
                        this.radioChange("method", value);
                      }}
                      isValue={true}
                      isOtherStyle={true}
                      tipContents="多组比较时，找出丰度最高组的方式；详见分析介绍界面LEfSe分析相应内容"
                    />
                    <InputAnalysisComponent
                      inputValue={lda}
                      inputAnalysisChange={value => {
                        this.inputAnalysisChange("lda", value);
                      }}
                      labelName="LDA阈值"
                      placeholder="取值范围：1~5整数"
                    />
                    <InputAnalysisComponent
                      inputValue={abund_pre}
                      inputAnalysisChange={value => {
                        this.inputAnalysisChange("abund_pre", value);
                      }}
                      labelName="丰度过滤阈值"
                      placeholder="取值范围：0~0.01小数"
                    />
                    <RadioAnalysisComponent
                      labelName="Wilcoxon检验"
                      radioValue={wilcoxon_test}
                      radioList={[
                        { value: "1", name: "是" },
                        {
                          value: "0",
                          name: "否"
                        }
                      ]}
                      radioChange={value => {
                        this.radioChange("wilcoxon_test", value);
                      }}
                      isValue={true}
                    />
                    <RadioAnalysisComponent
                      labelName="检验比较方式"
                      radioValue={wilcoxon}
                      radioList={[
                        { value: "1", name: "严格" },
                        {
                          value: "0",
                          name: "宽松"
                        }
                      ]}
                      radioChange={value => {
                        this.radioChange("wilcoxon", value);
                      }}
                      isValue={true}
                      tipContents="二级分组的比较和检验方式；详见分析介绍界面"
                    />
                    <RadioAnalysisComponent
                      labelName="数据处理"
                      radioValue={calculate}
                      radioList={[
                        { value: "sample", name: "组内样本求均值" },
                        {
                          value: "group",
                          name: "按组求总体平均值"
                        }
                      ]}
                      radioChange={value => {
                        this.radioChange("calculate", value);
                      }}
                      isValue={true}
                      isOtherStyle={true}
                      tipContents="计算物种总体丰度值，用于进行过滤或可视化"
                    />
                  </div>
                </div>
                <div className="button-container">
                  <div
                    className="form-content-button"
                    onClick={this.submitClick}
                  >
                    {runBool ? (
                      <span>
                        <Icon type="loading" style={{ marginRight: 5 }} />
                        运行中
                      </span>
                    ) : (
                      "运行"
                    )}
                  </div>
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                {selectValue == "first_image" ? (
                  <div className="right-process-overview chart-adjustment-conatiner">
                    <Collapse
                      bordered={false}
                      defaultActiveKey={[]}
                      expandIcon={({ isActive }) => (
                        <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                      )}
                      onChange={this.collapseChangeFirst}
                    >
                      <Panel
                        header="全局设置"
                        key="chartSet_first"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <div className="adjustment-form-container">
                            <SelectIconColumnComponent
                              value={chartSet_first.color_name}
                              labelName="图表颜色"
                              selectChartChange={value =>
                                this.selectChartChangeFirst(
                                  value,
                                  "chartSet_first",
                                  "color_name"
                                )
                              }
                            />

                            <SelectComponent
                              labelName="最高分类水平"
                              selectOptionsArr={[
                                "class",
                                "order",
                                "family",
                                "genus",
                                "species"
                              ]}
                              value={chartSet_first.level_max}
                              selectChartChange={value =>
                                this.selectChartChangeFirst(
                                  value,
                                  "chartSet_first",
                                  "level_max"
                                )
                              }
                              tipContents="分支图展示的最外层的分类学水平"
                            />

                            <InputOtherComponent
                              labelName="LDA阈值"
                              placeholder="取值范围：[1,5],整数，一位小数"
                              inputChartChange={value =>
                                this.inputChartChangeFirst(
                                  value,
                                  "chartSet_first",
                                  "lda"
                                )
                              }
                              value={chartSet_first.lda}
                              tipContents="基于LEfSe分析结果中的LDA的阈值进一步进行过滤"
                            />

                            <InputOtherComponent
                              labelName="分类水平阈值"
                              placeholder="取值范围：0~0.1"
                              inputChartChange={value =>
                                this.inputChartChangeFirst(
                                  value,
                                  "chartSet_first",
                                  "abund_aft"
                                )
                              }
                              value={chartSet_first.abund_aft}
                              tipContents="通过设置丰度比值，在图中去除不显著的低丰度物种，提高图片可读性"
                            />

                            <InputOtherComponent
                              labelName="分类水平数目"
                              placeholder="1~200整数"
                              addonBefore="LDA值TOP"
                              inputChartChange={value =>
                                this.inputChartChangeFirst(
                                  value,
                                  "chartSet_first",
                                  "top"
                                )
                              }
                              value={chartSet_first.top}
                              tipContents="图中展示的标记物种的上限，若进过LDA阈值过滤后，标记物种超过该数值，将自动提高LDA阈值"
                            />

                            <RadioComponent
                              radioArr={[
                                { value: "italic", name: "是" },
                                { value: "plain", name: "否" }
                              ]}
                              value={chartSet_first.taxa_italic}
                              labelName="物种名斜体"
                              radioChartChange={this.radioChartChangeFirst}
                            />
                          </div>
                        </div>
                      </Panel>
                      <Panel
                        header="主标题设置"
                        key="themeSet_first"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="主标题样式"
                            bg_color={themeSet_first.main_title_color}
                            color_button={"color-button-first"}
                            inputChartChange={value =>
                              this.inputChartChangeFirst(
                                value,
                                "themeSet_first",
                                "main_title"
                              )
                            }
                            fontsizeValue={themeSet_first.main_title_size}
                            fontValue={themeSet_first.main_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeFirst(
                                value,
                                type,
                                "themeSet_first",
                                "title"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="副标题样式"
                            bg_color={themeSet_first.subtitle_color}
                            color_button={"color-sub-button-first"}
                            fontsizeValue={themeSet_first.subtitle_size}
                            fontValue={themeSet_first.subtitle_font}
                            isSubtitle={true}
                            subtitle={themeSet_first.subtitle}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeFirst(
                                value,
                                type,
                                "themeSet_first",
                                "tag"
                              );
                            }}
                            radioChartChange={value =>
                              this.radioChartChangeFirstTheme("subtitle", value)
                            }
                            tipContents="图中是否显示副标题，副标题将给出实际的LDA阈值"
                          />
                        </div>
                      </Panel>
                      <Panel
                        header="图例设置"
                        key="legendSet_first"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="物种图例"
                            bg_color={legendSet_first.legend_title_color}
                            color_button={"color-button-legend-title-first"}
                            inputChartChange={value =>
                              this.inputChartChangeFirst(
                                value,
                                "legendSet_first",
                                "legend_title"
                              )
                            }
                            isImage={true}
                            fontsizeValue={legendSet_first.legend_title_size}
                            fontValue={legendSet_first.legend_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeFirst(
                                value,
                                type,
                                "legendSet_first",
                                "title"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="物种图例标签"
                            bg_color={legendSet_first.legend_text_color}
                            color_button={"color-button-legend-text-first"}
                            type="tag"
                            fontsizeValue={legendSet_first.legend_text_size}
                            fontValue={legendSet_first.legend_text_font}
                            isImage={true}
                            isLegend_pos={true}
                            legend_pos={legendSet_first.legend_pos}
                            radioChartChange={value =>
                              this.radioChartChangeFirstLegend(
                                "legend_pos",
                                value
                              )
                            }
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeFirst(
                                value,
                                type,
                                "legendSet_first",
                                "tag"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="分组图例"
                            bg_color={legendSet_first.legend_title_color2}
                            color_button={"color-button-legend-title-first2"}
                            inputChartChange={value =>
                              this.inputChartChangeFirst(
                                value,
                                "legendSet_first",
                                "legend_title2"
                              )
                            }
                            isImage={true}
                            fontsizeValue={legendSet_first.legend_title_size2}
                            fontValue={legendSet_first.legend_title_font2}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeFirst(
                                value,
                                type,
                                "legendSet_first",
                                "title"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="分组图例标签"
                            bg_color={legendSet_first.legend_text_color2}
                            color_button={"color-button-legend-text-first2"}
                            type="tag"
                            fontsizeValue={legendSet_first.legend_text_size2}
                            fontValue={legendSet_first.legend_text_font2}
                            isImage={true}
                            isLegend_pos={true}
                            legend_pos={legendSet_first.legend_pos2}
                            radioChartChange={value =>
                              this.radioChartChangeFirstLegend(
                                "legend_pos2",
                                value
                              )
                            }
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeFirst(
                                value,
                                type,
                                "legendSet_first",
                                "tag"
                              );
                            }}
                          />
                        </div>
                      </Panel>
                    </Collapse>
                  </div>
                ) : (
                  <div className="right-process-overview chart-adjustment-conatiner">
                    <Collapse
                      bordered={false}
                      defaultActiveKey={[]}
                      expandIcon={({ isActive }) => (
                        <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                      )}
                      onChange={this.collapseChangeSecond}
                    >
                      <Panel
                        header="全局设置"
                        key="chartSet_second"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <div className="adjustment-form-container">
                            <SelectIconColumnComponent
                              value={chartSet_second.color_name}
                              labelName="图表颜色"
                              selectChartChange={value =>
                                this.selectChartChangeSecond(
                                  value,
                                  "chartSet_second",
                                  "color_name"
                                )
                              }
                            />

                            <SelectComponent
                              labelName="最高分类水平"
                              selectOptionsArr={[
                                "class",
                                "order",
                                "family",
                                "genus",
                                "species"
                              ]}
                              value={chartSet_second.level_max}
                              selectChartChange={value =>
                                this.selectChartChangeSecond(
                                  value,
                                  "chartSet_second",
                                  "level_max"
                                )
                              }
                            />

                            <InputOtherComponent
                              labelName="LDA阈值"
                              placeholder="取值范围：[1,5],整数，一位小数"
                              inputChartChange={value =>
                                this.inputChartChangeSecond(
                                  value,
                                  "chartSet_second",
                                  "lda"
                                )
                              }
                              value={chartSet_second.lda}
                            />

                            <InputOtherComponent
                              labelName="分类水平数目"
                              placeholder="1~200整数"
                              addonBefore="LDA值TOP"
                              inputChartChange={value =>
                                this.inputChartChangeSecond(
                                  value,
                                  "chartSet_second",
                                  "top"
                                )
                              }
                              value={chartSet_second.top}
                            />

                            <RadioComponent
                              radioArr={[
                                { value: "italic", name: "是" },
                                { value: "plain", name: "否" }
                              ]}
                              value={chartSet_second.taxa_italic}
                              labelName="物种名斜体"
                              radioChartChange={this.radioChartChangeSecond}
                            />
                          </div>
                        </div>
                      </Panel>
                      <Panel
                        header="主标题设置"
                        key="themeSet_second"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="主标题样式"
                            bg_color={themeSet_second.main_title_color}
                            color_button={"color-button-second"}
                            inputChartChange={value =>
                              this.inputChartChangeSecond(
                                value,
                                "themeSet_second",
                                "main_title"
                              )
                            }
                            fontsizeValue={themeSet_second.main_title_size}
                            isImage={true}
                            fontValue={themeSet_second.main_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeSecond(
                                value,
                                type,
                                "themeSet_second",
                                "title"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="副标题样式"
                            bg_color={themeSet_second.subtitle_color}
                            color_button={"color-sub-button-second"}
                            fontsizeValue={themeSet_second.subtitle_size}
                            fontValue={themeSet_second.subtitle_font}
                            // inputChartChange={value =>
                            //   this.inputChartChangeSecond(
                            //     value,
                            //     "themeSet_second",
                            //     "subtitle"
                            //   )
                            // }
                            isSubtitle={true}
                            subtitle={themeSet_second.subtitle}
                            isImage={true}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeSecond(
                                value,
                                type,
                                "themeSet_second",
                                "tag"
                              );
                            }}
                            radioChartChange={value =>
                              this.radioChartChangeSecondTheme(
                                "subtitle",
                                value
                              )
                            }
                          />
                        </div>
                      </Panel>

                      <Panel
                        header="X轴设置"
                        key="xAxisSet"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标题样式"
                            bg_color={xAxisSet.x_title_color}
                            color_button={"color-button-xAxis-title"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "xAxisSet",
                                "x_title"
                              )
                            }
                            fontsizeValue={xAxisSet.x_title_size}
                            fontValue={xAxisSet.x_title_font}
                            isImage={true}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "xAxisSet",
                                "title"
                              );
                            }}
                          />
                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={xAxisSet.x_text_color}
                            color_button={"color-button-xAxis-text"}
                            type="tag"
                            isRotate={true}
                            rotateValue={xAxisSet.x_text_rotate}
                            fontsizeValue={xAxisSet.x_text_size}
                            fontValue={xAxisSet.x_text_font}
                            isImage={true}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "xAxisSet",
                                "tag"
                              );
                            }}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "xAxisSet",
                                "x_text_rotate"
                              )
                            }
                          />
                        </div>
                      </Panel>
                      <Panel
                        header="Y轴设置"
                        key="yAxisSet"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={yAxisSet.y_title_color}
                            color_button={"color-button-yAxis-title"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "yAxisSet",
                                "y_title"
                              )
                            }
                            fontsizeValue={yAxisSet.y_title_size}
                            fontValue={yAxisSet.y_title_font}
                            isImage={true}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "yAxisSet",
                                "title"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={yAxisSet.y_text_color}
                            color_button={"color-button-yAxis-text"}
                            type="tag"
                            isRotate={true}
                            rotateValue={yAxisSet.y_text_rotate}
                            fontsizeValue={yAxisSet.y_text_size}
                            fontValue={yAxisSet.y_text_font}
                            isImage={true}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "yAxisSet",
                                "tag"
                              );
                            }}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "yAxisSet",
                                "y_text_rotate"
                              )
                            }
                          />
                        </div>
                      </Panel>
                      <Panel
                        header="图例设置"
                        key="legendSet_second"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标题样式"
                            bg_color={legendSet_second.legend_title_color}
                            color_button={"color-button-legend-title-second"}
                            inputChartChange={value =>
                              this.inputChartChangeSecond(
                                value,
                                "legendSet_second",
                                "legend_title"
                              )
                            }
                            isImage={true}
                            fontsizeValue={legendSet_second.legend_title_size}
                            fontValue={legendSet_second.legend_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeSecond(
                                value,
                                type,
                                "legendSet_second",
                                "title"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={legendSet_second.legend_text_color}
                            color_button={"color-button-legend-text-second"}
                            type="tag"
                            fontsizeValue={legendSet_second.legend_text_size}
                            fontValue={legendSet_second.legend_text_font}
                            isImage={true}
                            isLegend_pos={true}
                            legend_pos={legendSet_second.legend_pos}
                            radioChartChange={value =>
                              this.radioChartChangeSecondLegend(
                                "legend_pos",
                                value
                              )
                            }
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeSecond(
                                value,
                                type,
                                "legendSet_second",
                                "tag"
                              );
                            }}
                          />
                        </div>
                      </Panel>
                    </Collapse>
                  </div>
                )}

                <div
                  className="update-chart-container"
                  style={{ paddingBottom: "10px" }}
                >
                  <div className="button-element" onClick={this.updateChart}>
                    更新绘图
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default LEfSe;
