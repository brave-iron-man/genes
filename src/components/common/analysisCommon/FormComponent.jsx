import React, { Component } from "react";
import {
  Select,
  Checkbox,
  Radio,
  Input,
  Icon,
  Popover,
  Slider,
  Tooltip
} from "antd";
import { renderOptionMethod, colorRgb } from "../../../utils/tableMethods";
import { IconFontSymbol } from "../IconFontComponent";
import $ from "jquery";

const fontSize = { fontSize: "45px" };
const { Option } = Select;

class SelectComponent extends Component {
  selectChange = value => {
    this.props.selectChartChange(value);
  };

  render() {
    const {
      selectOptionsArr,
      value,
      labelName,
      disabled,
      defaulBool
    } = this.props;
    let changeValue = defaulBool ? { value: value } : { defaultValue: value };
    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Select
            // defaultValue={value}
            {...changeValue}
            onChange={this.selectChange}
            disabled={disabled}
          >
            {renderOptionMethod(selectOptionsArr)}
          </Select>
        </div>
      </div>
    );
  }
}

const heatMapColor = {
  first_color: ["#D47F1A", "#F5F1E7", "#28A89B"],
  second_color: ["#C51B7D", "#F8F0F4", "#4D9221"],
  third_color: ["#B2182B", "#F8EFE9", "#2166AC"],
  fourth_color: ["#0000FF", "#0CE2F2", "#FF0000"],
  fifth_color: ["#084081", "#6AC1C8", "#F7FCF0"],
  sixth_color: ["#0000FF", "#ffffff", "#FF0000"],
  seventh_color: ["#3399CC", "#ffffff", "#FF6666"]
};
const heatMapcoloArr = [
  {
    name: "BrBG",
    value: "first_color",
    icon: "icon-brbg"
  },
  {
    name: "PiYG",
    value: "second_color",
    icon: "icon-piyg"
  },
  {
    name: "RdBu",
    value: "third_color",
    icon: "icon-rdbu"
  },
  {
    name: "bl2rd",
    value: "fourth_color",
    icon: "icon-blrd"
  },
  {
    name: "gnbu",
    value: "fifth_color",
    icon: "icon-gnbu"
  },
  {
    name: "Gwr-1",
    value: "sixth_color",
    icon: "icon-gwr"
  },
  {
    name: "Bwr-1",
    value: "seventh_color",
    icon: "icon-bwr"
  }
];

class SelectIconComponent extends Component {
  selectChange = value => {
    this.props.selectChartChange(value);
  };

  render() {
    const { value, labelName } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Select defaultValue={value} onChange={this.selectChange}>
            {heatMapcoloArr.map((item, index) => {
              return (
                <Option key={index} value={item.value}>
                  <span style={{ position: "absolute", top: "-35px" }}>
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
      </div>
    );
  }
}

const valueArr = {
  first_color: [
    "#3B4992",
    "#EE0000",
    "#008B45",
    "#631879",
    "#008280",
    "#BB0021",
    "#5F559B",
    "#A20056",
    "#808180",
    "#1B1919",
    "#3B499290",
    "#EE000090",
    "#008B4590",
    "#63187990",
    "#00828090",
    "#BB002190",
    "#5F559B90",
    "#A2005690",
    "#80818090",
    "#1B191990",
    "#3B499250",
    "#EE000050",
    "#008B4550",
    "#63187950",
    "#00828050",
    "#BB002150",
    "#5F559B50",
    "#A2005650",
    "#80818050",
    "#1B191950"
  ],
  second_color: [
    "#00468B",
    "#ED0000",
    "#42B540",
    "#0099B4",
    "#925E9F",
    "#FDAF91",
    "#AD002A",
    "#ADB6B6",
    "#1B1919",
    "#00468B90",
    "#ED000090",
    "#42B54090",
    "#0099B490",
    "#925E9F90",
    "#FDAF9190",
    "#AD002A90",
    "#ADB6B690",
    "#1B191990",
    "#00468B50",
    "#ED000050",
    "#42B54050",
    "#0099B450",
    "#925E9F50",
    "#FDAF9150",
    "#AD002A50",
    "#ADB6B650",
    "#1B191950"
  ],
  third_color: [
    "#BC3C29",
    "#0072B5",
    "#E18727",
    "#20854E",
    "#7876B1",
    "#6F99AD",
    "#DC91FF",
    "#EE4C97",
    "#BC3C2990",
    "#0072B590",
    "#E1872790",
    "#20854E90",
    "#7876B190",
    "#6F99AD90",
    "#DC91FF90",
    "#EE4C9790",
    "#BC3C2950",
    "#0072B550",
    "#E1872750",
    "#20854E50",
    "#7876B150",
    "#6F99AD50",
    "#DC91FF50",
    "#EE4C9750"
  ],
  fourth_color: [
    "#374E55",
    "#DF8F44",
    "#00A1D5",
    "#B24745",
    "#79AF97",
    "#6A6599",
    "#80796B",
    "#374E5590",
    "#DF8F4490",
    "#00A1D590",
    "#B2474590",
    "#79AF9790",
    "#6A659990",
    "#80796B90",
    "#374E5550",
    "#DF8F4450",
    "#00A1D550",
    "#B2474550",
    "#79AF9750",
    "#6A659950",
    "#80796B50"
  ],
  fifth_color: [
    "#BF5B17",
    "#F0027F",
    "#386CB0",
    "#FDC086",
    "#BEAED4",
    "#7FC97F",
    "#FB8072",
    "#666666",
    "#B5B1B1",
    "#BF5B1790",
    "#F0027F90",
    "#386CB090",
    "#FDC08690",
    "#BEAED490",
    "#7FC97F90",
    "#FB807290",
    "#66666690",
    "#B5B1B190",
    "#BF5B1750",
    "#F0027F50",
    "#386CB050",
    "#FDC08650",
    "#BEAED450",
    "#7FC97F50",
    "#FB807250",
    "#66666650",
    "#B5B1B150"
  ],
  sixth_color: [
    "#FF6600",
    "#FFFF66",
    "#009966",
    "#FF6666",
    "#666600",
    "#CCFFCC",
    "#669933",
    "#339966",
    "#FF660090",
    "#FFFF6690",
    "#00996690",
    "#FF666690",
    "#66660090",
    "#CCFFCC90",
    "#66993390",
    "#33996690",
    "#FF660050",
    "#FFFF6650",
    "#00996650",
    "#FF666650",
    "#66660050",
    "#CCFFCC50",
    "#66993350",
    "#33996650"
  ],
  seventh_color: [
    // "#FF553D",
    // "#66C6FF",
    // "#1EE7C7",
    // "#5A8EFF",
    // "#F97C54",
    // "#8EA9F4",
    // "#7BDCC5",
    // "#FF2E44",
    // "#EC9D58",
    // "#CCCCCC",
    // "rgba(255, 85, 61, 0.5)",
    // "rgba(102,198,255,0.5)",
    // "rgba(30,231,199,0.5)",
    // "rgba(90,142,255,0.5)",
    // "rgba(249,124,84,0.5)",
    // "rgba(142,169,244,0.5)",
    // "rgba(123,220,197,0.5)",
    // "rgba(255,46,86,0.5)",
    // "rgba(236,157,88,0.5)",
    // "rgba(204,204,204,0.5)",
    // "rgba(255,85,61,0.3)",
    // "rgba(102,198,255,0.3)",
    // "rgba(30,231,199,0.3)",
    // "rgba(90,142,255,0.3)",
    // "rgba(249,124,84,0.3)",
    // "rgba(142,169,244,0.3)",
    // "rgba(123,220,197,0.3)",
    // "rgba(255,46,86,0.3)",
    // "rgba(236,157,88,0.3)",
    // "rgba(204,204,204,0.3 )"
    "#E64B35",
    "#4DBBD5",
    "#00A087",
    "#3C5488",
    "#F39B7F",
    "#8491B4",
    "#91D1C2",
    "#DC0000",
    "#7E6148",
    "#CCCCCC",
    "#E64B3590",
    "#4DBBD590",
    "#00A08790",
    "#3C548890",
    "#F39B7F90",
    "#8491B490",
    "#91D1C290",
    "#DC000090",
    "#7E614890",
    "#CCCCCC90",
    "#E64B3550",
    "#4DBBD550",
    "#00A08750",
    "#3C548850",
    "#F39B7F50",
    "#8491B450",
    "#91D1C250",
    "#DC000050",
    "#7E614850",
    "#CCCCCC50"
  ]
};

const coloArr = [
  {
    name: "AAAS",
    value: "first_color",
    icon: "icon-aaas"
  },
  {
    name: "Lancet",
    value: "second_color",
    icon: "icon-lancet"
  },
  {
    name: "NEJM",
    value: "third_color",
    icon: "icon-nejm"
  },
  {
    name: "JAMA",
    value: "fourth_color",
    icon: "icon-jama"
  },
  {
    name: "Report",
    value: "fifth_color",
    icon: "icon-report"
  },
  {
    name: "DEF",
    value: "sixth_color",
    icon: "icon-def-"
  },
  {
    name: "NPG",
    value: "seventh_color",
    icon: "icon-npg"
  }
];

class SelectIconColumnComponent extends Component {
  selectChange = value => {
    this.props.selectChartChange(value);
  };

  render() {
    const { value, labelName } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Select defaultValue={value} onChange={this.selectChange}>
            {coloArr.map((item, index) => {
              return (
                <Option key={index} value={item.value}>
                  <span style={{ position: "absolute", top: "-35px" }}>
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
      </div>
    );
  }
}

class MultiCheckboxComponent extends Component {
  render() {
    const {
      labelName,
      checkedArr,
      checkedContainer,
      labelNameStyle,
      checkedStyle,
      checkedItemStyle,
      checkboxStyle,
      checkedTxtStyle,
      checkboxChartChange
    } = this.props;

    return (
      <div style={{ display: "flex", ...checkedContainer }}>
        <span
          style={{
            whiteSpace: "nowrap",
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            fontFamily: "PingFang-SC-Medium, PingFang-SC",
            ...labelNameStyle
          }}
        >
          {labelName}
        </span>
        <div style={{ display: "flex", marginLeft: 24, ...checkedStyle }}>
          <span style={{ ...checkedItemStyle }}>
            {checkedArr.map((item, index) => (
              <Checkbox
                onChange={e => checkboxChartChange(e.target.checked, index)}
                checked={item.checked}
                key={item.txt + index}
                disabled={item.disabled}
                style={{ marginLeft: 0, ...checkboxStyle }}
              >
                <span
                  style={{
                    fontWeight: 500,
                    fontFamily: "PingFang-SC-Medium, PingFang-SC",
                    color: "rgba(0, 0, 0, 0.4)",
                    fontWeight: 500,
                    checkedTxtStyle
                  }}
                >
                  {item.txt}
                </span>
              </Checkbox>
            ))}
          </span>
        </div>
      </div>
    );
  }
}

class CheckboxComponent extends Component {
  onChange = e => {
    this.props.checkboxChartChange(e.target.checked);
  };

  render() {
    const { labelName, checkboxName, checked } = this.props;

    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Checkbox onChange={this.onChange} checked={checked}>
            {checkboxName}
          </Checkbox>
        </div>
      </div>
    );
  }
}

class RadioComponent extends Component {
  onChange = e => {
    this.props.radioChartChange(e.target.value);
  };

  render() {
    const { labelName, radioArr, value } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Radio.Group onChange={this.onChange} value={value}>
            {radioArr.map((item, index) => {
              return (
                <Radio value={item.value} key={index}>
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

class RadioWordwrap extends Component {
  onChange = e => {
    this.props.radioChange(
      this.props.type
        ? {
            type: this.props.type,
            value: e.target.value
          }
        : e.target.value
    );
  };
  render() {
    const {
      labelName,
      radioArr,
      defaultStatus,
      value,
      radioStyle,
      labelNameStyle,
      radioGroupStyle,
      radioGroupSubStyle,
      radioGroupSubArrStyle,
      radioGroupSubSpanStyle,
      radioGroupSubSpanArrStyle,
      tooltipIconStyle,
      tooltipIconTitle
    } = this.props;
    let defaultObj = defaultStatus ? { defaultValue: value } : { value: value };
    return (
      <div style={{ display: "flex", ...radioStyle }}>
        <span style={{ whiteSpace: "nowrap", ...labelNameStyle }}>
          {labelName}
        </span>
        <div style={{ display: "flex", flexWrap: "wrap", ...radioGroupStyle }}>
          {
            <Radio.Group onChange={this.onChange} {...defaultObj}>
              {radioArr.map((item, index) => (
                <Radio
                  value={item.value}
                  style={{ ...radioGroupSubStyle }}
                  style={
                    radioGroupSubArrStyle && radioGroupSubArrStyle.length
                      ? {
                          ...radioGroupSubArrStyle[index],
                          ...radioGroupSubStyle
                        }
                      : { ...radioGroupSubStyle }
                  }
                  key={item.value}
                >
                  <span
                    style={
                      radioGroupSubSpanArrStyle &&
                      radioGroupSubSpanArrStyle.length
                        ? {
                            ...radioGroupSubSpanArrStyle[index],
                            ...radioGroupSubSpanStyle
                          }
                        : { ...radioGroupSubSpanStyle }
                    }
                  >
                    {item.name}
                  </span>
                </Radio>
              ))}
            </Radio.Group>
          }
        </div>
        <Tooltip placement="top" title={tooltipIconTitle}>
          <Icon
            type="question-circle"
            style={{
              display: "none",
              marginBottom: -5,
              fontSize: 16,
              color: "rgba(0,0,0,0.2)",
              ...tooltipIconStyle
            }}
          />
        </Tooltip>
      </div>
    );
  }
}

class InputComponent extends Component {
  onChange = e => {
    this.props.inputChartChange(e.target.value);
  };

  render() {
    const { labelName, placeholder } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Input onChange={this.onChange} placeholder={placeholder} />
        </div>
      </div>
    );
  }
}

class SelectOtherComponent extends Component {
  selectChange = (value, type) => {
    this.props.selecteOtherChange(value, type);
  };

  render() {
    const {
      fontsizeSelectOptionsArr,
      fontSelectOptionsArr,
      fontValue,
      fontsizeValue
    } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">字体</span>
        <div className="form-element">
          <Select
            defaultValue={fontValue}
            onChange={value => this.selectChange(value, "font")}
            style={{ width: "140px" }}
          >
            {renderOptionMethod(fontSelectOptionsArr)}
          </Select>
          <Select
            defaultValue={fontsizeValue}
            onChange={value => this.selectChange(value, "fontSize")}
            style={{ width: "60px", marginLeft: "20px" }}
          >
            {renderOptionMethod(fontsizeSelectOptionsArr)}
          </Select>
        </div>
      </div>
    );
  }
}

class ColpickComponent extends Component {
  render() {
    const { bg_color, color_button, label_name, disabled } = this.props;
    return (
      <div className="form-details">
        <span
          className="form-label"
          style={{ position: "relative", top: "-11px" }}
        >
          {label_name ? label_name : "颜色"}
        </span>
        <div className="form-element">
          <div className="form-element-color-container">
            <div
              className="color-sample"
              style={{ background: bg_color }}
            ></div>
            <div className="color-rgba">{colorRgb(bg_color)}</div>
            <div
              className="color-button"
              id={color_button}
              style={disabled ? { pointerEvents: "none" } : {}}
            >
              <img src={require("../../../image/color_template.png")} alt="" />
            </div>
          </div>
        </div>
      </div>
    );
  }
}

class SelectAnalysisComponent extends Component {
  selectChange = value => {
    this.props.selectChange(value);
  };
  render() {
    const {
      value,
      selectOptionsArr,
      labelName,
      isValue,
      isdropdownMatchSelectWidth
    } = this.props;
    return (
      <div className="element-detail">
        <span className="form-content-label">{labelName}</span>
        {isValue ? (
          <Select
            value={value}
            onChange={this.selectChange}
            dropdownMatchSelectWidth={isdropdownMatchSelectWidth ? false : true}
          >
            {renderOptionMethod(selectOptionsArr)}
          </Select>
        ) : (
          <Select
            defaultValue={value}
            onChange={this.selectChange}
            dropdownMatchSelectWidth={isdropdownMatchSelectWidth ? false : true}
          >
            {renderOptionMethod(selectOptionsArr)}
          </Select>
        )}
      </div>
    );
  }
}

class RadioAnalysisComponent extends Component {
  radioChange = e => {
    this.props.radioChange(e.target.value);
  };

  render() {
    const {
      radioList,
      radioValue,
      labelName,
      isValue,
      isOtherStyle
    } = this.props;
    return (
      <div
        className={
          isOtherStyle ? "element-detail other-radio-style" : "element-detail"
        }
      >
        <span className="form-content-label">{labelName}</span>
        {isValue ? (
          <Radio.Group value={radioValue} onChange={this.radioChange}>
            {radioList.map((item, index) => {
              return (
                <Radio value={item.value} key={index}>
                  {item.name}
                </Radio>
              );
            })}
          </Radio.Group>
        ) : (
          <Radio.Group defaultValue={radioValue} onChange={this.radioChange}>
            {radioList.map((item, index) => {
              return (
                <Radio value={item.value} key={index}>
                  {item.name}
                </Radio>
              );
            })}
          </Radio.Group>
        )}
      </div>
    );
  }
}

const tipsElement = <span>Top</span>;

class InputAddonAnalysisComponent extends Component {
  onChange = e => {
    this.props.inputAnalysisChange(e.target.value);
  };

  render() {
    const { inputValue, labelName } = this.props;

    return (
      <div className="element-detail">
        <span className="form-content-label input-label">{labelName}</span>
        <Input
          type="text"
          addonBefore={tipsElement}
          onChange={this.onChange}
          value={inputValue}
        />
      </div>
    );
  }
}

class IconFoldComponent extends Component {
  foldClick = () => {
    if (this.props.iconType === "menu-fold") {
      $(".right-process-content").animate(
        {
          width: "430px"
        },
        () => {
          this.props.foldCallBack("menu-unfold");
        }
      );
      $(".left-process-content").animate({
        width: $(".analysis-process-content").width() - 450 + "px"
      });
    } else {
      $(".right-process-content").animate(
        {
          width: "0px"
        },
        () => {
          this.props.foldCallBack("menu-fold");
        }
      );
      $(".left-process-content").animate({
        width: "100%"
      });
    }
  };
  render() {
    return (
      <Popover
        content={
          <span>{this.props.iconType === "menu-unfold" ? "收起" : "展开"}</span>
        }
      >
        <Icon
          type={this.props.iconType}
          onClick={this.foldClick}
          style={{
            fontSize: "20px",
            position: "relative",
            left: "-15px",
            top: "5px",
            cursor: "pointer"
          }}
        />
      </Popover>
    );
  }
}
class Transparency extends Component {
  render() {
    let {
      labelName,
      transparencyStyle,
      labelNameStyle,
      iconStyle,
      sliderStyle,
      ...others
    } = this.props;
    return (
      <div
        style={{ display: "flex", alignItems: "center", ...transparencyStyle }}
      >
        <span
          style={{
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            ...labelNameStyle
          }}
        >
          {labelName ? labelName : "透明度"}
        </span>
        <img
          src={require("../../../image/opacity.png")}
          style={{
            width: 16,
            height: 16,
            marginLeft: 37,
            marginRight: 20,
            ...iconStyle
          }}
          alt="透明度"
        />
        <Slider
          {...others}
          // min={0}
          // max={1}
          // step={0.01}
          // onChange={value => {
          //   console.log(typeof value);
          // }}
          // step={0.01}
          // value={}
          // value={typeof inputValue === 'number' ? inputValue : 0}
          style={{ width: 182, margin: 0, ...sliderStyle }}
        />
      </div>
    );
  }
}

class MultiSelectComponent extends Component {
  render() {
    const {
      labelName,
      selectLeftArr,
      selectRightArr,
      selectLeftValue,
      selectRightValue,
      selectContainer,
      labelNameStyle,
      selectStyle,
      selectLeftStyle,
      selectRightStyle,
      selectLeftChange,
      selectRightChange
    } = this.props;
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          ...selectContainer
        }}
      >
        <span
          style={{
            whiteSpace: "nowrap",
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            fontFamily: "PingFang-SC-Medium, PingFang-SC",
            ...labelNameStyle
          }}
        >
          {labelName}
        </span>
        <div
          style={{
            display: "flex",

            marginLeft: 24,
            ...selectStyle
          }}
        >
          <Select
            value={selectLeftValue}
            onChange={selectLeftChange}
            style={{ width: 120, ...selectLeftStyle }}
          >
            {selectLeftArr.map((item, index) => (
              <Option
                value={typeof item !== "object" ? item : item.value}
                key={typeof item !== "object" ? item : item.value}
              >
                {typeof item !== "object" ? item : item.name}
              </Option>
            ))}
          </Select>
          <Select
            value={selectRightValue}
            onChange={selectRightChange}
            style={{ width: 87, marginLeft: 12, ...selectRightStyle }}
          >
            {selectRightArr.map((item, index) => (
              <Option
                value={typeof item !== "object" ? item : item.value}
                key={typeof item !== "object" ? item : item.value}
              >
                {typeof item !== "object" ? item : item.name}
              </Option>
            ))}
          </Select>
        </div>
      </div>
    );
  }
}

class InputAddonComponent extends Component {
  render() {
    const {
      labelName,
      labelNameStyle,
      inputAddonStyle,
      inputStyle,
      inputValue,
      defaulBool,
      ...other
    } = this.props;
    let value = defaulBool ? {defaultValue: inputValue}: {value: inputValue};
    return (
      <div
        style={{ display: "flex", alignItems: "center", ...inputAddonStyle }}
      >
        <span
          style={{
            color: "rgba(0, 0, 0, 0.6)",
            fontWeight: 500,
            labelNameStyle
          }}
        >
          {labelName}
        </span>
        <Input
          {...value}
          {...other}
          style={{ width: 218, marginLeft: 10, ...inputStyle }}
        />
      </div>
    );
  }
}

class SelectOwnComponent extends Component {
  render() {
    const {
      selectArr,
      labelName,
      labelNameStyle,
      selectBoxStyle,
      selectStyle,
      defaultBool,
      selectValue,
      selectChange
    } = this.props;
    let value = defaultBool
      ? { defaultValue: selectValue }
      : { value: selectValue };
    return (
      <div style={{ display: "flex", alignItems: "center", ...selectBoxStyle }}>
        <span style={{ ...labelNameStyle }}>{labelName}：</span>
        <Select style={{ width: 210, marginLeft: 14, ...selectStyle }} {...value} onChange={selectChange}>
          {selectArr.map((item, index) => 
            <Option
              value={typeof item === "object" ? item.value : item}
              key={typeof item === "object" ? item.value : item}
            >
              {typeof item === "object" ? item.name : item}
            </Option>
          )}
        </Select>
      </div>
    );
  }
}

export {
  SelectIconComponent,
  SelectComponent,
  CheckboxComponent,
  RadioComponent,
  RadioWordwrap,
  InputComponent,
  SelectOtherComponent,
  ColpickComponent,
  SelectAnalysisComponent,
  RadioAnalysisComponent,
  InputAddonAnalysisComponent,
  IconFoldComponent,
  SelectIconColumnComponent,
  valueArr,
  heatMapColor,
  Transparency,
  MultiCheckboxComponent,
  MultiSelectComponent,
  InputAddonComponent,
  SelectOwnComponent
};
