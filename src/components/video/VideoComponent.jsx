import React, { PureComponent, Component, Fragment } from "react";
import { Input, Upload, Radio, Icon, Dropdown, Menu } from "antd";
import $ from "jquery";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import "../../style/videoComponent";
const { TextArea } = Input;
class VideoInput extends Component {
  render() {
    const {
      labelName,
      value,
      defaultBool,
      videoStyle,
      labelStyle,
      inputStyle,
      ...other
    } = this.props;
    const valueObj = defaultBool ? { defaultValue: value } : { value: value };

    return (
      <div className="video-input-component" style={{ ...videoStyle }}>
        <span className="vi-component-label" style={{ ...labelStyle }}>
          {labelName}
        </span>
        <Input
          className="vi-component-input"
          {...valueObj}
          {...other}
          style={{ ...inputStyle }}
        />
      </div>
    );
  }
}
class VideoInputUpload extends Component {
  render() {
    const {
      labelName,
      value,
      defaultBool,
      videoStyle,
      labelStyle,
      inputStyle,
      inputUploadStyle,
      ...other
    } = this.props;
    const valueObj = defaultBool ? { defaultValue: value } : { value: value };
    return (
      <div className="video-input-upload" style={{ ...videoStyle }}>
        <span className="vi-upload-label" style={{ ...labelStyle }}>
          {labelName}
        </span>
        <div className="vi-upload-area" style={{ ...inputUploadStyle }}>
          <Input
            className="viu-area-input"
            {...valueObj}
            {...other}
            style={{ ...inputStyle }}
          />
          <div className="viu-area-file">
            <div className="viua-file-top">
              <Upload>
                <div className="viuaf-top-left">
                  <IconFontSymbol
                    icon="icon-local_upload1"
                    style={{ fontSize: 46 }}
                  />
                  <div className="viuaft-left-txt">本地上传</div>
                </div>
              </Upload>
              <div className="viuaf-top-right">
                <IconFontSymbol
                  icon="icon-cloud_upload"
                  style={{ fontSize: 46 }}
                />
                <div className="viuaft-right-txt">云端上传</div>
              </div>
            </div>
            <div className="viua-file-bottom">
              <span>
                文件类型：仅支持<b>mp4</b>;
              </span>
              <span>
                视频大小：不超<b>10G</b>
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

class VideoTextArea extends Component {
  render() {
    const {
      labelName,
      value,
      defaultBool,
      textAreaBoxStyle,
      textAreaStyle,
      labelStyle,
      numberStyle,
      ...other
    } = this.props;
    const valueObj = defaultBool ? { defaultValue: value } : { value: value };
    return (
      <div className="video-textArea-wrap" style={{ ...textAreaBoxStyle }}>
        <span className="vt-wrap-label" style={{ ...labelStyle }}>
          {labelName}
        </span>
        <div className="vt-wrap-content">
          <TextArea
            className="vt-wrap-area"
            {...valueObj}
            {...other}
            autosize={{
              minRows: 6,
              maxRows: 6
            }}
            style={{ ...textAreaStyle }}
          />
          <div className="vt-wrap-number" style={{ ...numberStyle }}>
            <span className="vtw-number-item1">{value.length}</span>/
            <span className="vtw-number-item2">100</span>
          </div>
        </div>
      </div>
    );
  }
}

class VideoCharge extends Component {
  render() {
    const {
      labelName,
      radioValue,
      inputValue,
      radioArr,
      addonBefore,
      prefix,
      radioDefaultBool,
      inputDefaultBool,
      radioInputStyle,
      labelStyle,
      areaStyle,
      radioBoxStyle,
      radioStyle,
      inputStyle,
      inputOnChange,
      ...other
    } = this.props;
    const radioValueObj = radioDefaultBool
      ? { defaultValue: radioValue }
      : { value: radioValue };
    const inputValueObj = inputDefaultBool
      ? { defaultValue: inputValue }
      : { value: inputValue };
    return (
      <div className="video-charge-component" style={{ ...radioInputStyle }}>
        <span className="vc-component-label" style={{ ...labelStyle }}>
          {labelName}
        </span>
        <div className="vc-component-area" style={{ ...areaStyle }}>
          <div className="vcc-area-radio" style={{ ...radioBoxStyle }}>
            <Radio.Group
              {...radioValueObj}
              {...other}
              className="vcca-radio-group"
              style={{ ...radioStyle }}
            >
              {radioArr.map((item, index) => (
                <Radio
                  value={typeof item === "object" ? item.value : item}
                  key={typeof item === "object" ? item.value : item}
                >
                  {typeof item === "object" ? item.name : item}
                </Radio>
              ))}
            </Radio.Group>
          </div>
          <Input
            style={{ ...inputStyle }}
            className={`vcc-area-input${radioValue ? " hide" : ""}`}
            addonBefore={addonBefore}
            prefix={prefix ? prefix : "￥"}
            {...inputValueObj}
            onChange={inputOnChange}
          />
        </div>
      </div>
    );
  }
}

class VideoRadioGroup extends Component {
  render() {
    const {
      labelName,
      radioArr,
      value,
      defaultBool,
      radioBoxStyle,
      labelStyle,
      radioStyle,
      radioWrapStyle,
      ...other
    } = this.props;
    const valueObj = defaultBool ? { defaultValue: value } : { value: value };
    return (
      <div className="video-radio-group" style={{ ...radioBoxStyle }}>
        <span className="vr-group-label" style={{ ...labelStyle }}>
          {labelName}
        </span>
        <div className="vr-group-area" style={{ ...radioWrapStyle }}>
          <Radio.Group
            className="vrg-area-radio"
            {...valueObj}
            {...other}
            style={{ ...radioStyle }}
          >
            {radioArr.map((item, index) => (
              <Radio
                value={typeof item === "object" ? item.value : item}
                key={typeof item === "object" ? item.value : item}
              >
                {typeof item === "object" ? item.name : item}
              </Radio>
            ))}
          </Radio.Group>
        </div>
      </div>
    );
  }
}

class VideoCover extends Component {
  render() {
    const {
      coverArr,
      value,
      defaultBool,
      labelName,
      coverBoxStyle,
      labelStyle,
      coverWrapStyle,
      coverLeftStyle,
      coverMaskStyle,
      coverRightStyle,
      coverRadioStyle,
      ...other
    } = this.props;
    const valueObj = defaultBool ? { defaultValue: value } : { value: value };
    return (
      <div className="video-cover-component" style={{ ...coverBoxStyle }}>
        <span className="vc-component-label" style={{ ...labelStyle }}>
          {labelName}
        </span>
        <div className="vc-component-content" style={{ ...coverWrapStyle }}>
          <div className="vcc-content-tooltip">
            （格式jpeg、png，文件大小≤3MB，建议尺寸≥570*300，最低尺寸≥228*200）
          </div>
          <div className="vcc-content-wrap">
            <div className="vcc-content-own" style={{ ...coverLeftStyle }}>
              {/* <img
              src={require("../../image/Interactive_box.png")}
              alt="uploadcover"
              className="vccc-own-img"
            /> */}
              <div
                className="vccc-own-mask vccc-own-mask--active"
                style={{ ...coverMaskStyle }}
              >
                <div className="vcco-mask-wrap">
                  <IconFont
                    icon="icon-image2"
                    style={{ fontSize: 25 }}
                    className="vcccom-wrap-item1"
                  />
                  <div className="vcccom-wrap-item2">上传封面</div>
                </div>
              </div>
            </div>
            <div className="vcc-content-default" style={{ ...coverRightStyle }}>
              <div className="vccc-default-row"></div>
              <Radio.Group
                className="vccc-default-radio"
                style={{ ...coverRadioStyle }}
                {...valueObj}
                {...other}
              >
                {coverArr.map((item, index) => (
                  <Radio key={index} value={item.value}>
                    <img
                      src={item.url}
                      alt="cover"
                      className="vcccd-radio-img"
                    />
                  </Radio>
                ))}
                {/* <Radio>
                  <img
                    src={require("../../image/chart.png")}
                    alt="cover"
                    className="vcccd-radio-img"
                  />
                </Radio>
                <Radio>
                  <img
                    src={require("../../image/chart.png")}
                    alt="cover"
                    className="vcccd-radio-img"
                  />
                </Radio>
                <Radio>
                  <img
                    src={require("../../image/chart.png")}
                    alt="cover"
                    className="vcccd-radio-img"
                  />
                </Radio> */}
              </Radio.Group>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

class AddTags extends Component {
  render() {
    const {
      tagsArr,
      value,
      inputErr,
      labelName,
      newTag,
      defaultBool,
      addTagsBoxStyle,
      labelStyle,
      addTagsStyle,
      selectTags,
      delTags,
      addClick,
      tagChange,
      pressEnter
    } = this.props;
    const valueObj = defaultBool ? { defaultValue: value } : { value: value };
    return (
      <div className="add-tags-component" style={{ ...addTagsBoxStyle }}>
        <span className="at-component-label" style={{ ...labelStyle }}>
          {labelName}
        </span>
        <div className="at-component-content" style={{ ...addTagsStyle }}>
          {tagsArr.map((item, index) => (
            <Fragment key={item.value + index}>
              <div
                className={`atc-content-tag ${
                  item.checked
                    ? " atc-content-tag-select"
                    : " atc-content-tag-hover"
                }`}
                onClick={() => selectTags(index)}
              >
                <span className="atcc-tag-txt">12312</span>
                <Icon
                  type="close"
                  className="atcc-tag-icon"
                  onClick={e => delTags(e, index)}
                />
              </div>
            </Fragment>
          ))}

          <div className={`atc-content-input${newTag ? "" : " hide"}`}>
            <Input
              {...valueObj}
              onChange={tagChange}
              onPressEnter={pressEnter}
              ref={input => {
                this.inputRef = input;
              }}
              className="atcc-input-item1"
            />
            <div className="atcc-input-item2 fail-color">{inputErr}</div>
          </div>
          <div
            className={`atc-content-btn${newTag ? " hide" : ""}`}
            onClick={() => addClick(this.inputRef)}
          >
            <Icon type="plus" className="atcc-btn-icon" />
          </div>
        </div>
      </div>
    );
  }
}

class AddCatalog extends Component {
  state = {
    catalogArr: [
      {
        value: "1212",
        children: ["afadf", "dfasdfas"]
      },
      {
        value: "3222",
        children: ["afadf", "dfasdfas"]
      }
    ],
    catalogValue: ""
  };
  componentDidMount() {
    $(".accculf-right-dropdown")
      .mouseenter(function() {
        $(this)
          .parents(".acccul-first-right")
          .addClass("acccul-first-right-active")
          .parents(".acccu-li-first")
          .addClass("acccu-li-first--active");
      })
      .mouseleave(function() {
        $(this)
          .parents(".acccul-first-right")
          .removeClass("acccul-first-right-active")
          .parents(".acccu-li-first")
          .removeClass("acccu-li-first--active");
      });
  }

  catalogChange = e => {
    this.setState({
      catalogValue: e.target.value
    });
  };
  addFirstCatalog = () => {
    let { catalogArr, catalogValue } = this.state;
    if (!catalogValue) return;
    catalogArr.unshift({
      value: catalogValue,
      children: []
    });
    this.setState({
      catalogArr,
      catalogValue: ""
    });
  };
  collapseFn = index => {
    if ($(`.acccu-li-second-collapse${index}`).hasClass("hide")) {
      $(`.acccu-li-second-collapse${index}`).removeClass("hide");
      $(`.accculf-left-icon${index}`).addClass("accculf-left-icon-rotate");
    } else {
      $(`.acccu-li-second-collapse${index}`).addClass("hide");
      $(`.accculf-left-icon${index}`).removeClass("accculf-left-icon-rotate");
    }
  };
  renameCatalog = firstIndex => {
    console.log(firstIndex);
  };
  delCatalog = (firstIndex, secondIndex) => {
    console.log(firstIndex);
    console.log(secondIndex);
  };

  menu = (firstIndex, secondIndex) => {
    return (
      <Menu>
        <Menu.Item onClick={() => this.renameCatalog(firstIndex)}>
          重命名
        </Menu.Item>
        <Menu.Item onClick={() => this.delCatalog(firstIndex, secondIndex)}>
          删除目录
        </Menu.Item>
      </Menu>
    );
  };
  render() {
    const { catalogValue } = this.state;
    return (
      <div className="add-catalog-component">
        <span className="ac-component-label">专题目录</span>
        <div className="ac-component-content">
          <Input
            value={catalogValue}
            className="acc-content-input"
            onChange={this.catalogChange}
            addonAfter={<Icon type="plus" onClick={this.addFirstCatalog} />}
          />
          <ul className="acc-content-ul">
            {this.state.catalogArr.map((item, index) => (
              <li className="accc-ul-li" key={index}>
                <div className="acccu-li-first">
                  <div className="acccul-first-left">
                    <Icon
                      type="caret-right"
                      className={`accculf-left-icon accculf-left-icon${index} ${
                        item.children.length ? "" : " hide"
                      }`}
                      onClick={() => this.collapseFn(index)}
                    />
                    <div className="accculf-left-title">
                      <Input className="accculfl-title-input hide" />
                      <div className="accculfl-title-txt">12</div>
                    </div>
                  </div>
                  <div className="acccul-first-right">
                    <div
                      className="accculf-right-add"
                      onClick={() => {
                        console.log(22);
                      }}
                    >
                      <Icon type="plus" />
                    </div>
                    <Dropdown
                      overlay={this.menu(1)}
                      placement="topCenter"
                      getPopupContainer={() =>
                        document.getElementsByClassName(
                          "accculf-right-operate"
                        )[0]
                      }
                      overlayClassName="accculf-right-dropdown"
                    >
                      <div className="accculf-right-operate">
                        <Icon type="ellipsis" />
                      </div>
                    </Dropdown>
                  </div>
                </div>
                <div
                  className={`acccu-li-second-wrap hide acccu-li-second-collapse${index}`}
                >
                  <Input className="accculs-left-add hide" />
                  {item.children.map((val, i) => (
                    <div className="acccu-li-second" key={i}>
                      <div className="acccul-second-left">
                        <div className="accculs-left-txt">1212</div>
                        <Input className="accculs-left-input hide" />
                      </div>
                      <Dropdown
                        overlay={this.menu(1, 2)}
                        placement="topCenter"
                        getPopupContainer={() =>
                          document.getElementsByClassName(
                            "acccul-second-right"
                          )[0]
                        }
                        overlayClassName="accul-second-right-dropdown"
                      >
                        <div className="acccul-second-right">
                          <Icon type="ellipsis" />
                        </div>
                      </Dropdown>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
}

export {
  VideoInput,
  VideoInputUpload,
  VideoTextArea,
  VideoCharge,
  VideoRadioGroup,
  VideoCover,
  AddTags,
  AddCatalog
};
