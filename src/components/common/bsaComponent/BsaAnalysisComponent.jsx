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
    const { title, value, selectArr, element_name, otherSelectWidth } =
      this.props;
    return (
      <div className="detail-container">
        <div className="left-title">{title}</div>
        <div className="right-select">
          <Select
            onChange={value => this.props.elementChange(value, element_name)}
            value={value}
            dropdownMatchSelectWidth={!otherSelectWidth}
          >
            {renderOptionMethod(selectArr)}
          </Select>
        </div>
      </div>
    );
  }
}

class InputBsaComponent extends Component {
  render() {
    const { title, placeholder, value, element_name, type, disabled } =
      this.props;
    return (
      <div className="detail-container">
        <div className="left-title">{title}</div>
        <div className="right-select">
          <Input
            type={type == "number" ? "number" : "text"}
            onChange={e =>
              this.props.elementChange(
                type == "number" ? Number(e.target.value) : e.target.value,
                element_name
              )
            }
            disabled={disabled}
            placeholder={placeholder}
            value={value}
          />
        </div>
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

export {
  SelectBsaComponent,
  InputBsaComponent,
  ButtonBsa,
  BsaRadioComponent,
  SelectIconArrComponent,
  CheckboxChartComponent,
  SliderChartComponent,
  SliderChartInputComponent,
  getRecordList,
  getAnalysisDetails
};
