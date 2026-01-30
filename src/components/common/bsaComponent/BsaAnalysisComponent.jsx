import React, { Component } from "react";
import { Select, Input, Icon, Radio, message, Checkbox, Slider } from "antd";
import SelectedIcon from "../analysisCommon/SelectedIconComponent";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";
import api from "../../../fetch/bsaAnalysisApi";

const { Option } = Select;
const chapter_obj = {
  snpIndexDistribution: "snpIndexCalc",
  regionalAnalysisOfTargetTraits: "snpIndexCalc",
  targetRegionGeneGo: "snpIndexTarget",
  targetRegionGeneKegg: "snpIndexTarget",
  gpsDistribution: "gpsCalc",
  gpsRegionalAnalysisOfTargetTraits: "gpsPlot",
  gpsTargetRegionGeneGo: "gpsTarget",
  gpsTargetRegionGeneKegg: "gpsTarget",
  mutMapDistribution: "mutmapCalc",
  mutMapTarget: "mutmapCalc",
  mutMapTargetGo: "mutmapTarget",
  mutMapTargetKegg: "mutmapTarget",
  edDistribution: "edCalc",
  edTarget: "edCalc",
  edTargetGo: "edTarget",
  edTargetKegg: "edTarget",
  customCandidateGo: "targetRegion",
  customCandidateKegg: "targetRegion",
  targetSitePrimer: "targetRegion",
  targetSequence: "targetRegion"
};

const api_obj = {
  snpIndexDistribution: api.snpIndexCalc,
  regionalAnalysisOfTargetTraits: api.snpIndexCalc,
  gpsDistribution: api.gpsCalc,
  gpsRegionalAnalysisOfTargetTraits: api.gpsPlot,
  mutMapDistribution: api.mutmapCalc,
  mutMapTarget: api.mutmapCalc,
  edDistribution: api.edCalc,
  edTarget: api.edCalc
};

const renderOptionMethod = tableOptions => {
  return tableOptions.map((item, index) => {
    return (
      <Option
        key={index}
        value={
          item == "无"
            ? null
            : item.value || item.value === ""
            ? item.value
            : item
        }
      >
        {item.name ? item.name : item}
      </Option>
    );
  });
};

class SelectBsaComponent extends Component {
  render() {
    const {
      title,
      value,
      selectArr,
      element_name,
      otherSelectWidth,
      isCustom
    } = this.props;
    return (
      <div className="detail-container">
        <div
          className="left-title"
          style={isCustom && { width: "50px", marginLeft: "130px" }}
        >
          {title}
        </div>
        <div className="right-select">
          <Select
            onChange={value => this.props.elementChange(value, element_name)}
            value={value}
            dropdownMatchSelectWidth={!otherSelectWidth}
            style={isCustom && { width: "190px" }}
          >
            {renderOptionMethod(selectArr)}
          </Select>
        </div>
      </div>
    );
  }
}
const r = /^\+?[1-9][0-9]*$/;
class InputBsaComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      err_status: false,
      err_msg: ""
    };
  }
  elementChange = e => {
    const {
      type,
      element_name,
      min_number,
      test_name,
      max_number,
      min_number_other,
      err_msg
    } = this.props;
    this.props.elementChange(
      type == "number" ? Number(e.target.value) : e.target.value,
      element_name
    );
    if (test_name) {
      if (max_number) {
        if (err_msg) {
          if (
            Number(e.target.value) > min_number_other &&
            Number(e.target.value) <= max_number
          ) {
            this.setState({
              err_status: false,
              err_msg: ""
            });
            this.props.callBackTest(true, test_name);
          } else {
            this.setState({
              err_status: true,
              err_msg: `请输入${err_msg}之间的数字`
            });
            this.props.callBackTest(false, test_name);
          }
        } else {
          if (
            r.test(e.target.value) &&
            Number(e.target.value) >= min_number &&
            Number(e.target.value) <= max_number
          ) {
            this.setState({
              err_status: false,
              err_msg: ""
            });
            this.props.callBackTest(true, test_name);
          } else {
            this.setState({
              err_status: true,
              err_msg: `请输入[${min_number},${max_number}]范围内的整数`
            });
            this.props.callBackTest(false, test_name);
          }
        }
      } else {
        if (r.test(e.target.value) && Number(e.target.value) >= min_number) {
          this.setState({
            err_status: false,
            err_msg: ""
          });
          this.props.callBackTest(true, test_name);
        } else {
          this.setState({
            err_status: true,
            err_msg: `请输入>=${min_number}的整数`
          });
          this.props.callBackTest(false, test_name);
        }
      }
    }
  };
  render() {
    const { title, placeholder, value, type, disabled, isCustom } = this.props;
    const { err_status, err_msg } = this.state;
    return (
      <div className="bsa-set-input-error">
        <div className="detail-container">
          <div
            className="left-title"
            style={isCustom && { width: "50px", marginLeft: "130px" }}
          >
            {title}
          </div>
          <div className="right-select">
            <Input
              type={type == "number" ? "number" : "text"}
              onChange={e => this.elementChange(e)}
              disabled={disabled}
              placeholder={placeholder}
              value={value}
              style={isCustom && { width: "190px" }}
            />
          </div>
        </div>
        {err_status && (
          <div
            className="err-container"
            style={isCustom && { marginLeft: "50px" }}
          >
            {err_msg}
          </div>
        )}
      </div>
    );
  }
}

class ButtonBsa extends Component {
  render() {
    const { in_operation } = this.props;
    return (
      <div className="bsa-button-container" style={{ marginTop: "0px" }}>
        {in_operation ? (
          <div className="bsa-form-content-button">
            <Icon type="loading" /> 运行中
          </div>
        ) : (
          <div
            className="bsa-form-content-button"
            onClick={this.props.submitClick}
          >
            运行
          </div>
        )}
      </div>
    );
  }
}

class BsaRadioComponent extends Component {
  render() {
    const { title, radioArr, value, element_name } = this.props;
    return (
      <div className="detail-container">
        <div className="left-title">{title}</div>
        <div className="right-select">
          <Radio.Group
            onChange={e =>
              this.props.elementChange(e.target.value, element_name)
            }
            value={value}
          >
            {radioArr.map(item => {
              return (
                <Radio value={item.value} key={item.value}>
                  {item.name}
                </Radio>
              );
            })}
          </Radio.Group>
        </div>
      </div>
    );
  }
}

class SelectIconArrComponent extends Component {
  render() {
    const { selected, title, iconSelectedArr } = this.props;
    return (
      <div
        className="form-details"
        style={{ paddingTop: 10, paddingBottom: 10 }}
      >
        <span className="form-label" style={{ position: "relative", top: -5 }}>
          {title}
        </span>
        <div className="form-element">
          <SelectedIcon
            selectClick={this.props.selectClick}
            selected={selected}
            iconSelectedArr={iconSelectedArr}
          />
        </div>
      </div>
    );
  }
}

class CheckboxChartComponent extends Component {
  render() {
    const { value, title } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">{title}</span>
        <div className="form-element">
          <Checkbox
            onChange={e => this.props.onChangeCheck(e.target.checked)}
            checked={value}
          >
            显示数值
          </Checkbox>
        </div>
      </div>
    );
  }
}

class SliderChartComponent extends Component {
  render() {
    const { title, max, min, step, value } = this.props;
    return (
      <div
        className="form-details"
        style={{ paddingTop: 5, paddingBottom: 10 }}
      >
        <span className="form-label">{title}</span>
        <div className="form-element">
          <Slider
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={value => this.props.transparencyChange(value)}
            style={{
              width: 220,
              position: "relative",
              top: 10
            }}
          />
        </div>
      </div>
    );
  }
}

class SliderChartInputComponent extends Component {
  render() {
    const { title, min, max, step, value } = this.props;
    return (
      <div>
        <div
          className="form-details"
          style={{ display: "flex", alignItems: "center" }}
        >
          <span className="form-label">{title}</span>
          <div className="form-element">
            <Slider
              min={min}
              max={max}
              step={step}
              value={value}
              onChange={value => this.props.transparencyChange(value)}
              style={{
                width: 220,
                margin: 0
              }}
            />
          </div>
        </div>

        <div
          className="form-details"
          style={{
            display: "flex",
            alignItems: "center",
            padding: 0,
            position: "relative",
            top: "-10px"
          }}
        >
          <span className="form-label"></span>
          <div
            className="form-element"
            style={{
              display: "flex",
              alignItems: "center",
              fontWeight: 300
            }}
          >
            <span>{min}</span>
            <Input
              style={{
                width: "52px",
                marginLeft: "75px",
                marginRight: "75px",
                textAlign: "center"
              }}
              disabled={true}
              value={value}
            />
            <span>{max}</span>
          </div>
        </div>
      </div>
    );
  }
}

const getRecordList = async (project_id, callBack) => {
  const chapter =
    chapter_obj[
      window.location.pathname.split("/")[
        window.location.pathname.split("/").length - 1
      ]
    ];
  const res = await handleFetchPostJson(api.record_list, {
    project_id: project_id,
    chapter: chapter
  });
  if (res.data.code === 2000) {
    callBack(res.data.record_list);
  } else {
    message.error(res.data.message);
  }
};

const getAnalysisDetails = async (project_id, rnumber, callBack) => {
  const api_detail =
    api_obj[
      window.location.pathname.split("/")[
        window.location.pathname.split("/").length - 1
      ]
    ];
  const res = await handleFetchGet(
    `${api_detail}${project_id}${
      rnumber == "origin" ? "" : "/" + rnumber
    }?mode=jmap`
  );
  if (res.data.code === 2000) {
    let data = res.data;
    delete data.code;
    callBack(data);
  } else {
    message.error(res.data.message);
  }
};

const longChapter = {
  baseMassDistribution: "1_rawDataQC/1.3_perBaseQuality",
  baseErrorRateDistribution: "1_rawDataQC/1.4_perSeqQuality",
  baseContentDistribution: "1_rawDataQC/1.5_perBaseSeqContent",
  comparisonDepth: "2_mapStat/2.3_mappingDepthCov",
  SNPdetectionAndStatistics: "3_snp/3.1_snpStat",
  SNPcolorBody: "3_snp/3.2_snpChrDistribution",
  basePreference: "3_snp/3.3_baseBias",
  mutationSpectrum: "3_snp/3.4_mutationType",
  SNPnotes: "3_snp/3.5_snpAnnotationStat",
  inDelDetectionAndStatistics: "4_Indel/4.1_indelStat",
  inDelLengthDistribution: "4_Indel/4.2_indelLengthDistribution",
  inDelnotes: "4_Indel/4.3_indelAnnotationStat",
  snpIndexCalculation: "5_snpIndex/5.1_snpIndexCalc",
  snpIndexDistribution: "5_snpIndex/5.2_snpIndexPlot",
  regionalAnalysisOfTargetTraits: "5_snpIndex/5.3_snpIndexTarget",
  targetRegionGeneGo: "5_snpIndex/5.4_snpIndexTargetGo",
  targetRegionGeneKegg: "5_snpIndex/5.5_snpIndexTargetKegg",
  edCalculation: "6_ed/6.1_edCalc",
  edDistribution: "6_ed/6.2_edPlot",
  edTarget: "6_ed/6.3_edTarget",
  edTargetGo: "6_ed/6.4_edTargetGo",
  edTargetKegg: "6_ed/6.5_edTargetKegg",
  gpsCalculation: "7_gps/7.1_gpsCalc",
  gpsDistribution: "7_gps/7.2_gpsPlot",
  gpsRegionalAnalysisOfTargetTraits: "7_gps/7.3_gpsTarget",
  gpsTargetRegionGeneGo: "7_gps/7.4_gpsTargetGo",
  gpsTargetRegionGeneKegg: "7_gps/7.5_gpsTargetKegg",
  mutMapCalculation: "8_mutmap/8.1_mutmapCalc",
  mutMapDistribution: "8_mutmap/8.2_mutmapPlot",
  mutMapTarget: "8_mutmap/8.3_mutmapTarget",
  mutMapTargetGo: "8_mutmap/8.4_mutmapTargetGo",
  mutMapTargetKegg: "8_mutmap/8.5_mutmapTargetKegg",
  customCandidateArea: "9_targetRegion/9.1_targetRegion",
  customCandidateGo: "9_targetRegion/9.2_targetGo",
  customCandidateKegg: "9_targetRegion/9.3_targetKegg",
  targetSitePrimer: "9_targetRegion/9.4_targetSitePrimer",
  targetSequence: "9_targetRegion/9.5_targetSequence"
};

let chapter_name = {
  snpIndexCalc: {
    name: "SNPindex计算",
    parent: "SNPindex分析",
    path: "/snpIndexAnalysis/snpIndexCalculation",
    long_chapter: "5_snpIndex/5.1_snpIndexCalc"
  },
  snpIndexPlot: {
    name: "SNPindex分布",
    parent: "SNPindex分析",
    path: "/snpIndexAnalysis/snpIndexDistribution",
    long_chapter: "5_snpIndex/5.2_snpIndexPlot"
  },
  snpIndexTarget: {
    name: "目标性状区域分析",
    parent: "SNPindex分析",
    path: "/snpIndexAnalysis/regionalAnalysisOfTargetTraits",
    long_chapter: "5_snpIndex/5.3_snpIndexTarget"
  },
  snpIndexTargetGo: {
    name: "目标区域基因基因GO注释",
    parent: "SNPindex分析",
    path: "/snpIndexAnalysis/targetRegionGeneGo",
    long_chapter: "5_snpIndex/5.4_snpIndexTargetGo"
  },
  snpIndexTargetKegg: {
    name: "目标区域基因基因KEGG注释",
    parent: "SNPindex分析",
    path: "/snpIndexAnalysis/targetRegionGeneKegg",
    long_chapter: "5_snpIndex/5.5_snpIndexTargetKegg"
  },
  edCalc: {
    name: "ED计算",
    parent: "ED分析",
    path: "/edAnalysis/edCalculation",
    long_chapter: "6_ed/6.1_edCalc"
  },
  edPlot: {
    name: "ED分布",
    parent: "ED分析",
    path: "/edAnalysis/edDistribution",
    long_chapter: "6_ed/6.2_edPlot"
  },
  edTarget: {
    name: "目标性状区域分析",
    parent: "ED分析",
    path: "/edAnalysis/edTarget",
    long_chapter: "6_ed/6.3_edTarget"
  },
  edTargetGo: {
    name: "目标区域GO富集分析",
    parent: "ED分析",
    path: "/edAnalysis/edTargetGo",
    long_chapter: "6_ed/6.4_edTargetGo"
  },
  edTargetKegg: {
    name: "目标区域KEGG富集分析",
    parent: "ED分析",
    path: "/edAnalysis/edTargetKegg",
    long_chapter: "6_ed/6.5_edTargetKegg"
  },
  gpsCalc: {
    name: "GPS计算",
    parent: "GPS分析",
    path: "/gpsAnalysis/gpsCalculation",
    long_chapter: "7_gps/7.1_gpsCalc"
  },
  gpsPlot: {
    name: "GPS分布",
    parent: "GPS分析",
    path: "/gpsAnalysis/gpsDistribution",
    long_chapter: "7_gps/7.2_gpsPlot"
  },
  gpsTarget: {
    name: "目标性状区域分析",
    parent: "GPS分析",
    path: "/gpsAnalysis/gpsRegionalAnalysisOfTargetTraits",
    long_chapter: "7_gps/7.3_gpsTarget"
  },
  gpsTargetGo: {
    name: "目标区域GO富集分析",
    parent: "GPS分析",
    path: "/gpsAnalysis/gpsTargetRegionGeneGo",
    long_chapter: "7_gps/7.4_gpsTargetGo"
  },
  gpsTargetKegg: {
    name: "目标区域KEGG富集分析",
    parent: "GPS分析",
    path: "/gpsAnalysis/gpsTargetRegionGeneKegg",
    long_chapter: "7_gps/7.5_gpsTargetKegg"
  },
  mutmapCalc: {
    name: "MutMap计算",
    parent: "MutMap分析",
    path: "/mutMapAnalysis/mutMapCalculation",
    long_chapter: "8_mutmap/8.1_mutmapCalc"
  },
  mutmapPlot: {
    name: "MutMap分布",
    parent: "MutMap分析",
    path: "/mutMapAnalysis/mutMapDistribution",
    long_chapter: "8_mutmap/8.2_mutmapPlot"
  },
  mutmapTarget: {
    name: "目标性状区域分析",
    parent: "MutMap分析",
    path: "/mutMapAnalysis/mutMapTarget",
    long_chapter: "8_mutmap/8.3_mutmapTarget"
  },
  mutmapTargetGo: {
    name: "目标区域GO富集分析",
    parent: "MutMap分析",
    path: "/mutMapAnalysis/mutMapTargetGo",
    long_chapter: "8_mutmap/8.4_mutmapTargetGo"
  },
  mutmapTargetKegg: {
    name: "目标区域KEGG富集分析",
    parent: "MutMap分析",
    path: "/mutMapAnalysis/mutMapTargetKegg",
    long_chapter: "8_mutmap/8.5_mutmapTargetKegg"
  },
  targetRegion: {
    name: "自定义候选区域",
    parent: "候选区域分析",
    path: "/candidateRegionAnalysis/customCandidateArea",
    long_chapter: "9_targetRegion/9.1_targetRegion"
  },
  targetGo: {
    name: "自定义区域GO富集分析",
    parent: "候选区域分析",
    path: "/candidateRegionAnalysis/customCandidateGo",
    long_chapter: "9_targetRegion/9.2_targetGo"
  },
  targetKegg: {
    name: "自定义区域KEGG富集分析",
    parent: "候选区域分析",
    path: "/candidateRegionAnalysis/customCandidateKegg",
    long_chapter: "9_targetRegion/9.3_targetKegg"
  },
  targetSitePrimer: {
    name: "自定义候选区域引物设计",
    parent: "候选区域分析",
    path: "/candidateRegionAnalysis/targetSitePrimer",
    long_chapter: "9_targetRegion/9.4_targetSitePrimer"
  },
  targetSequence: {
    name: "自定义候选区域序列提取",
    parent: "候选区域分析",
    path: "/candidateRegionAnalysis/targetSequence",
    long_chapter: "9_targetRegion/9.5_targetSequence"
  }
};

const uniqueFunc = (arr, uniId) => {
  const res = new Map();
  return arr.filter(item => !res.has(item[uniId]) && res.set(item[uniId], 1));
};

const bsaDataProcessing = (menuList, headerArr, listData) => {
  const running = [],
    successful = [],
    failed = [],
    inqueue = [];
  listData.forEach(item => {
    if (item.state == "running") {
      running.push("running");
    } else if (item.state == "successful") {
      successful.push("successful");
    } else if (item.state == "failed") {
      failed.push("failed");
    } else if (item.state == "inqueue") {
      inqueue.push("inqueue");
    }
  });

  menuList.forEach(data => {
    data.parentArr = [];
    listData.forEach(item => {
      if (chapter_name[item.chapter] != undefined) {
        item.name = chapter_name[item.chapter].name;
        item.parent = chapter_name[item.chapter].parent;
        item.path = chapter_name[item.chapter].path;
      }
      if (item.state == data.status) {
        data.parentArr.push(item.parent);
      }
    });
    data.parentArr = [...new Set(data.parentArr)];
    data.parentArr.forEach(d => {
      let obj = {};
      obj.name = d;
      data.arr.push(obj);
    });
  });
  menuList.forEach(item => {
    delete item.parentArr;
  });
  menuList.forEach(item => {
    item.arr.forEach((data, index) => {
      data.children = [];
      data.chapter = index;
      listData.forEach(d => {
        if (d.state == item.status) {
          if (d.parent == data.name) {
            let obj = {};
            obj.name = d.name;
            obj.name_key = d.name + "@@" + d.record;
            data.children.push(obj);
          }
        }
      });
      data.children = uniqueFunc(data.children, "name");
    });
  });

  menuList.forEach(item => {
    item.arr.forEach(data => {
      data.children.forEach(value => {
        value.children = [];
        listData.forEach(d => {
          if (d.state == item.status) {
            if (data.name == d.parent) {
              if (value.name == d.name) {
                let obj = {};
                obj.name = d.record;
                obj.task_id = d.task_id;
                obj.error_reason = d.error_reason;
                obj.state = d.state;
                obj.chapter = d.chapter;
                obj.long_chapter = chapter_name[d.chapter].long_chapter;
                obj.path = d.path;
                value.children.push(obj);
              }
            }
          }
        });
      });
    });
  });
  headerArr[0].count = inqueue.length;
  headerArr[1].count = running.length;
  headerArr[2].count = successful.length;
  headerArr[3].count = failed.length;

  menuList[0].count = inqueue.length;
  menuList[1].count = running.length;
  menuList[2].count = successful.length;
  menuList[3].count = failed.length;

  return {
    menuList: menuList,
    headerArr: headerArr,
    listData: listData
  };
};

export {
  longChapter,
  SelectBsaComponent,
  InputBsaComponent,
  ButtonBsa,
  BsaRadioComponent,
  SelectIconArrComponent,
  CheckboxChartComponent,
  SliderChartComponent,
  SliderChartInputComponent,
  getRecordList,
  getAnalysisDetails,
  bsaDataProcessing
};
