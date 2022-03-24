import React, { PureComponent, Component, Fragment } from "react";
import {
  Input,
  Upload,
  Radio,
  Icon,
  Dropdown,
  Menu,
  message,
  Select,
  Tooltip,
  Popover
} from "antd";
import axios from "axios";
import $ from "jquery";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import UploadCover from "./../common/UploadCover";
import CloudFileVideo from "../common/CloudFileVideo";
import api from "../../fetch/cloudClass";
import { handleFetchPostJson } from "../../request/request";
import "../../style/videoComponent";
const { TextArea } = Input;
const { Option } = Select;
const numberRe = /^[0-9]+$/;
const tagRe = /^[0-9a-zA-Z\u4e00-\u9fa5]+$/;
class VideoInput extends Component {
  render() {
    const {
      labelName,
      value,
      defaultBool,
      videoStyle,
      labelStyle,
      inputStyle,
      content,
      popover,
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
        <Popover
          content={
            <div>
              {content &&
                content.map((item, index) => (
                  <div key={item + index}>
                    <span
                      style={{
                        fontSize: 20,
                        marginRight: 5,
                        position: "relative",
                        top: -3
                      }}
                    >
                      .
                    </span>
                    {item}
                  </div>
                ))}
            </div>
          }
        >
          <Icon
            type="question-circle"
            className={`vi-component-icon${popover ? "" : " hide"}`}
          />
        </Popover>
      </div>
    );
  }
}
class VideoInputUpload extends Component {
  state = {
    visible: false
  };
  uploader = null;
  timer = null;
  componentDidMount() {
    if (!$(".script").length) {
      $("body").append(
        `<script class="script" src="https://genescloud.cn/web/src/video_js/es6-promise.min.js"></script><script class="script" src="https://genescloud.cn/web/src/video_js/aliyun-upload-sdk-1.5.0.min.js"></script><script class="script" src="https://genescloud.cn/web/src/video_js/aliyun-oss-sdk-5.3.1.min.js"></script>`
      );
    }
    if (!FileReader.prototype.readAsBinaryString) {
      FileReader.prototype.readAsBinaryString = function (fileData) {
        var binary = "";
        var pt = this;
        var reader = new FileReader();
        reader.onload = function (e) {
          var bytes = new Uint8Array(reader.result);
          var length = bytes.byteLength;
          for (var i = 0; i < length; i++) {
            binary += String.fromCharCode(bytes[i]);
          }
          //pt.result  - readonly so assign binary
          pt.content = binary;
          pt.onload();
        };
        reader.readAsArrayBuffer(fileData);
      };
    }
  }
  componentWillUnmount() {
    clearTimeout(this.timer);
  }
  fileTab = (index, path) => {
    let { visible } = this.state;
    this.setState({
      visible: visible ? false : true
    });
    if (path) {
      this.props.selectFile({
        type: "cloud",
        path
      });
    }
  };

  // 上传文件
  fileChange = e => {
    let file = e.target.files[0];
    let arr = file && file.name.split(".");
    if (!file) {
      message.error("请先选择需要上传的文件！");
      return;
    } else if (!(arr.length && arr[arr.length - 1] === "mp4")) {
      message.error("仅支持mp4视频！");
      return;
    } else if (file.size / 1024 / 1024 / 1024 > 2) {
      message.error("单个视频最大不超过2G！");
      return;
    }
    var userData = '{"Vod":{}}';

    if (this.uploader) {
      this.uploader.stopUpload();
    }
    this.uploader = this.createUploader();
    this.uploader.addFile(file, null, null, null, userData);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.uploader.startUpload();
      clearTimeout(this.timer);
    }, 1000);
    this.form.reset();
  };

  // 创建上传方法
  createUploader = types => {
    let uploader = new AliyunUpload.Vod({
      timeout: 60000,
      partSize: 1048576,
      parallel: 5,
      retryCount: 3,
      retryDuration: 2,
      region: "cn-shanghai",
      userId: "1260213245391480",
      // 添加文件成功
      addFileSuccess: uploadInfo => {
        this.props.selectFile({
          type: "local",
          path: "视频上传中"
        });
        console.log("addFileSuccess: " + uploadInfo.file.name);
      },
      // 开始上传
      onUploadstarted: uploadInfo => {
        console.log(uploadInfo);
        console.log(uploadInfo.videoId);
        // 如果是 UploadAuth 上传方式, 需要调用 uploader.setUploadAuthAndAddress 方法
        // 如果是 UploadAuth 上传方式, 需要根据 uploadInfo.videoId是否有值，调用点播的不同接口获取uploadauth和uploadAddress
        // 如果 uploadInfo.videoId 有值，调用刷新视频上传凭证接口，否则调用创建视频上传凭证接口
        // 注意: 这里是测试 demo 所以直接调用了获取 UploadAuth 的测试接口, 用户在使用时需要判断 uploadInfo.videoId 存在与否从而调用 openApi
        // 如果 uploadInfo.videoId 存在, 调用 刷新视频上传凭证接口(https://help.aliyun.com/document_detail/55408.html)
        // 如果 uploadInfo.videoId 不存在,调用 获取视频上传地址和凭证接口(https://help.aliyun.com/document_detail/55407.html)
        // if (!uploadInfo.videoId) {
        //   console.log(uploadInfo);
        // let createUrl =
        //   "https://demo-vod.cn-shanghai.aliyuncs.com/voddemo/CreateUploadVideo?Title=testvod1&FileName=aa.mp4&BusinessType=vodai&TerminalType=pc&DeviceModel=iPhone9,2&UUID=59ECA-4193-4695-94DD-7E1247288&AppVersion=1.0.0&VideoId=5bfcc7864fc14b96972842172207c9e6";
        // axios.get(createUrl).then(({ data }) => {
        //   let uploadAuth = data.UploadAuth;
        //   let uploadAddress = data.UploadAddress;
        //   let videoId = data.VideoId;
        // uploader.setUploadAuthAndAddress(
        //   uploadInfo,
        //   uploadAuth,
        //   uploadAddress,
        //   videoId
        // );
        // });
        handleFetchPostJson(api.js_auth, {
          video_name: this.props.nameValue,
          file_name: uploadInfo.file.name,
          video_intro: this.props.introduce
        })
          .then(({ data }) => {
            if (data.code === 2000 && data.upload_auth.UploadAuth) {
              uploader.setUploadAuthAndAddress(
                uploadInfo,
                data.upload_auth.UploadAuth,
                data.upload_auth.UploadAddress,
                data.upload_auth.VideoId
              );
            } else {
              if (data.code === 2000) {
                message.error("获取上传地址和凭证失败！");
              } else {
                message.error(res.data.message);
              }
            }
          })
          .catch(err => {});
        console.log(
          "onUploadStarted:" +
            uploadInfo.file.name +
            ", endpoint:" +
            uploadInfo.endpoint +
            ", bucket:" +
            uploadInfo.bucket +
            ", object:" +
            uploadInfo.object
        );
        // } else {
        // 如果videoId有值，根据videoId刷新上传凭证
        // https://help.aliyun.com/document_detail/55408.html?spm=a2c4g.11186623.6.630.BoYYcY
        // let refreshUrl =
        //   "https://demo-vod.cn-shanghai.aliyuncs.com/voddemo/RefreshUploadVideo?BusinessType=vodai&TerminalType=pc&DeviceModel=iPhone9,2&UUID=59ECA-4193-4695-94DD-7E1247288&AppVersion=1.0.0&Title=haha1&FileName=xxx.mp4&VideoId=" +
        //   uploadInfo.videoId;
        // axios.get(refreshUrl).then(({ data }) => {
        //   let uploadAuth = data.UploadAuth;
        //   let uploadAddress = data.UploadAddress;
        //   let videoId = data.VideoId;
        //   uploader.setUploadAuthAndAddress(
        //     uploadInfo,
        //     uploadAuth,
        //     uploadAddress,
        //     videoId
        //   );
        // });
        // }
      },
      // 文件上传成功
      onUploadSucceed: uploadInfo => {
        console.log(uploadInfo);
        this.props.selectFile({
          type: "local",
          path: uploadInfo.file.name,
          videoId: uploadInfo.videoId
        });
        message.success("本地视频上传完成！");
        console.log(
          "onUploadSucceed: " +
            uploadInfo.file.name +
            ", endpoint:" +
            uploadInfo.endpoint +
            ", bucket:" +
            uploadInfo.bucket +
            ", object:" +
            uploadInfo.object
        );
      },
      // 文件上传失败
      onUploadFailed: (uploadInfo, code, message) => {
        message.error("文件上传失败！");
        this.props.selectFile({
          type: "local"
        });
        console.log(
          "onUploadFailed: file:" +
            uploadInfo.file.name +
            ",code:" +
            code +
            ", message:" +
            message
        );
      },
      // 取消文件上传
      onUploadCanceled: (uploadInfo, code, message) => {
        message.error("取消文件上传！");
        this.props.selectFile({
          type: "local"
        });
        console.log(
          "Canceled file: " +
            uploadInfo.file.name +
            ", code: " +
            code +
            ", message:" +
            message
        );
      },
      // 文件上传进度，单位：字节, 可以在这个函数中拿到上传进度并显示在页面上
      onUploadProgress: (uploadInfo, totalSize, progress) => {
        console.log(
          "onUploadProgress:file:" +
            uploadInfo.file.name +
            ", fileSize:" +
            totalSize +
            ", percent:" +
            Math.ceil(progress * 100) +
            "%"
        );
        // let progressPercent = Math.ceil(progress * 100);
        // self.authProgress = progressPercent
      },
      // 上传凭证超时
      onUploadTokenExpired: uploadInfo => {
        message.error("上传凭证超时！");
        this.props.selectFile({
          type: "local"
        });
        console.log(uploadInfo);
        // 上传大文件超时, 如果是上传方式一即根据 UploadAuth 上传时
        // 需要根据 uploadInfo.videoId 调用刷新视频上传凭证接口(https://help.aliyun.com/document_detail/55408.html)重新获取 UploadAuth
        // 然后调用 resumeUploadWithAuth 方法, 这里是测试接口, 所以我直接获取了 UploadAuth
        // let refreshUrl =
        //   "https://demo-vod.cn-shanghai.aliyuncs.com/voddemo/RefreshUploadVideo?BusinessType=vodai&TerminalType=pc&DeviceModel=iPhone9,2&UUID=59ECA-4193-4695-94DD-7E1247288&AppVersion=1.0.0&Title=haha1&FileName=xxx.mp4&VideoId=" +
        //   uploadInfo.videoId;
        // axios.get(refreshUrl).then(({ data }) => {
        //   let uploadAuth = data.UploadAuth;
        //   uploader.resumeUploadWithAuth(uploadAuth);
        //   console.log(
        //     "upload expired and resume upload with uploadauth " + uploadAuth
        //   );
        // });
      },
      // 全部文件上传结束
      onUploadEnd: uploadInfo => {
        console.log("onUploadEnd: uploaded all the files");
        console.log(uploadInfo);
      }
    });
    return uploader;
  };

  render() {
    const {
      labelName,
      value,
      defaultBool,
      videoStyle,
      labelStyle,
      inputStyle,
      inputUploadStyle,
      format,
      size,
      uploadBool,
      type,
      disabled,
      reSetFile,
      nameValue,
      introduce
    } = this.props;
    let { visible } = this.state;
    const valueObj = defaultBool ? { defaultValue: value } : { value: value };
    return (
      <div className="video-input-upload" style={{ ...videoStyle }}>
        <span className="vi-upload-label" style={{ ...labelStyle }}>
          {labelName}
        </span>
        <div className="vi-upload-area" style={{ ...inputUploadStyle }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <Input
              className={`viu-area-input${uploadBool ? " fail-border" : ""}`}
              {...valueObj}
              disabled={disabled}
              style={{ ...inputStyle }}
            />
            <Tooltip title="还原">
              <div
                className={`viu-area-icon${type === "new" ? " hide" : ""}`}
                onClick={reSetFile}
              >
                <Icon type="reload" />
              </div>
            </Tooltip>
          </div>
          <div className="viu-area-file">
            <div className="viua-file-top">
              <div className="viuaf-top-left">
                <IconFontSymbol
                  icon="icon-local_upload1"
                  style={{ fontSize: 46 }}
                />
                <div className="viuaft-left-txt">本地上传</div>
                <form ref={form => (this.form = form)}>
                  <label
                    className="viuaft-left-input"
                    onClick={() => {
                      if (!nameValue) {
                        message.warn("请填写视频名称！");
                      } else if (!introduce) {
                        message.warn("请填写视频介绍！");
                      }
                    }}
                  >
                    <input
                      type="file"
                      name="file"
                      accept="video/mp4"
                      style={{ display: "none" }}
                      onChange={e => this.fileChange(e)}
                      className="viuaft-left-input"
                      disabled={!nameValue || !introduce ? true : false}
                    />
                  </label>
                </form>
              </div>
              <div className="viuaf-top-right" onClick={this.fileTab}>
                <IconFontSymbol
                  icon="icon-cloud_upload"
                  style={{ fontSize: 46 }}
                />
                <div className="viuaft-right-txt">云端上传</div>
              </div>
            </div>
            <div className="viua-file-bottom">
              <span>
                文件类型：仅支持<b>{format ? format : "mp4"}</b>;
              </span>
              <span>
                视频大小：不超<b>{size ? size : "2G"}</b>
              </span>
            </div>
          </div>
        </div>
        {visible ? <CloudFileVideo cloudFile={this.fileTab} /> : ""}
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
      failBool,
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
            className={`vt-wrap-area${failBool ? " fail-border" : ""}`}
            {...valueObj}
            {...other}
            autosize={{
              minRows: 6,
              maxRows: 6
            }}
            style={{ ...textAreaStyle }}
          />
          <div className="vt-wrap-number" style={{ ...numberStyle }}>
            <span className="vtw-number-item1">{value ? value.length : 0}</span>
            /<span className="vtw-number-item2">100</span>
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
      placeholder,
      failBool,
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
                  disabled={typeof item === "object" ? item.disabled : false}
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
            className={`vcc-area-input${radioValue ? " hide" : ""} ${
              failBool ? " vcc-area-input-fail" : ""
            }`}
            addonBefore={addonBefore}
            prefix={prefix ? prefix : "￥"}
            {...inputValueObj}
            placeholder={placeholder}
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
  state = {
    imgType: "",
    localImg: "",
    visible: false
  };
  // 取消
  cancelFn = () => {
    this.setState({
      visible: false
    });
  };

  render() {
    const {
      btnTxt,
      width,
      height,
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
      replaceCover,
      type,
      ...other
    } = this.props;
    let { localImg, visible, imgType } = this.state;
    const valueObj = defaultBool ? { defaultValue: value } : { value: value };
    return (
      <div className="video-cover-component" style={{ ...coverBoxStyle }}>
        <span className="vc-component-label" style={{ ...labelStyle }}>
          {labelName}
        </span>
        <div className="vc-component-content" style={{ ...coverWrapStyle }}>
          <div className="vcc-content-tooltip">
            （格式jpeg、png，文件大小≤3MB，建议尺寸≥570*300，最低尺寸≥380*200）
          </div>
          <div className="vcc-content-wrap">
            <div className="vcc-content-own" style={{ ...coverLeftStyle }}>
              <img src={value} alt="uploadcover" className="vccc-own-img" />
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
              <form ref={form => (this.form = form)}>
                <label className="vccc-own-input">
                  <input
                    type="file"
                    name="file"
                    accept="image/png, image/jpeg"
                    className="vccc-own-input"
                    style={{ display: "none" }}
                    onChange={e => {
                      let file = e.target.files[0];
                      if (!file) {
                        message.error("请先选择需要上传的图片！");
                        return;
                      } else if (
                        file.type !== "image/jpeg" &&
                        file.type !== "image/png"
                      ) {
                        message.error("请上传格式为jpeg/png的图片！");
                        return;
                      }
                      let reader = new FileReader();
                      reader.readAsDataURL(file);
                      reader.onload = event => {
                        let image = new Image();
                        image.src = event.target.result;
                        image.onload = () => {
                          console.log(
                            "图片的宽度为" +
                              image.width +
                              ",长度为" +
                              image.height
                          );
                          this.form.reset();
                          if (image.width < width || image.height < height) {
                            message.error(
                              `图片解析失败，请上传 ${width}*${height} 尺寸以上图片，当前图片 ${image.width}*${image.height}`
                            );
                            return;
                          }
                          this.setState({
                            visible: true,
                            imgType: file.type,
                            localImg: event.target.result
                          });
                        };
                      };
                    }}
                  />
                </label>
              </form>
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
                  <Radio
                    key={
                      typeof item === "object" ? item.url + index : item + index
                    }
                    value={typeof item === "object" ? item.url : item}
                  >
                    <img
                      src={typeof item === "object" ? item.url : item}
                      alt="cover"
                      className="vcccd-radio-img"
                    />
                  </Radio>
                ))}
              </Radio.Group>
            </div>
          </div>
        </div>
        <UploadCover
          width={width}
          height={height}
          btnTxt={btnTxt}
          localImg={localImg}
          visible={visible}
          type={type}
          imgType={imgType}
          replaceCover={replaceCover}
          cancel={this.cancelFn}
        />
      </div>
    );
  }
}

class AddTags extends Component {
  componentDidMount() {}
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
                <span className="atcc-tag-txt">{item.value}</span>
                <Icon
                  type="close"
                  className={`atcc-tag-icon${item.disabled ? " hide" : ""}`}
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
            className={`${
              tagsArr.length >= 20
                ? "atc-content-btn-disabled"
                : "atc-content-btn"
            }${newTag ? " hide" : ""}`}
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
    originCatalogArr: [
      // {
      //   value: "aaa",
      //   fold: true,
      //   add: false,
      //   modify: false,
      //   addValue: "",
      //   children: [
      //     {
      //       subValue: "aaa111",
      //       subModify: false
      //     },
      //     {
      //       subValue: "aaa222",
      //       subModify: false
      //     }
      //   ]
      // },
      // {
      //   value: "bbb",
      //   fold: true,
      //   add: false,
      //   modify: false,
      //   addValue: "",
      //   children: [
      //     {
      //       subValue: "bbb111",
      //       subModify: false
      //     },
      //     {
      //       subValue: "bbb222",
      //       subModify: false
      //     }
      //   ]
      // }
    ],
    catalogArr: [
      // {
      //   value: "aaa",
      //   fold: true,
      //   add: false,
      //   modify: false,
      //   addValue: "",
      //   children: [
      //     {
      //       subValue: "aaa111",
      //       subModify: false
      //     },
      //     {
      //       subValue: "aaa222",
      //       subModify: false
      //     }
      //   ]
      // },
      // {
      //   value: "bbb",
      //   fold: true,
      //   add: false,
      //   modify: false,
      //   addValue: "",
      //   children: [
      //     {
      //       subValue: "bbb111",
      //       subModify: false
      //     },
      //     {
      //       subValue: "bbb222",
      //       subModify: false
      //     }
      //   ]
      // }
    ],
    catalogValue: ""
  };
  componentDidMount() {
    $(".accculf-right-dropdown")
      .mouseenter(function () {
        $(this)
          .parents(".acccul-first-right")
          .addClass("acccul-first-right-active")
          .parents(".acccu-li-first")
          .addClass("acccu-li-first--active");
      })
      .mouseleave(function () {
        $(this)
          .parents(".acccul-first-right")
          .removeClass("acccul-first-right-active")
          .parents(".acccu-li-first")
          .removeClass("acccu-li-first--active");
      });

    $(document).bind("click", e => {
      if (
        !$(e.target).hasClass("video-input-common") &&
        !$(e.target)
          .parents(".video-dropdown-component")
          .hasClass("ant-dropdown") &&
        !(
          $(e.target).parents().hasClass("video-operate-component") ||
          $(e.target).hasClass("video-operate-component")
        ) &&
        !(
          $(e.target).parents().hasClass("video-add-component") ||
          $(e.target).hasClass("video-add-component")
        ) &&
        !(
          $(e.target).hasClass("ant-input-group-addon") ||
          $(e.target).parents().hasClass("ant-input-group-addon")
        )
      ) {
        this.disappearFn(true);
      }
    });
  }

  componentWillUnmount() {
    $(document).unbind("click");
  }

  // 所有内容集合
  arrFn = (firstIndex, secondIndex) => {
    let arr = [];
    let { subject, subjectArr } = this.props;
    let { catalogArr, originCatalogArr } = this.state;
    originCatalogArr.forEach((item, index) => {
      if (firstIndex !== index) {
        arr.push(item.value);
      }

      item.children.forEach((val, i) => {
        if (secondIndex !== i) {
          arr.push(val.subValue);
        }
      });
    });
    arr.push(subject, ...subjectArr);
    return arr;
  };

  // 判断条件
  conditionFn = (arr, value) => {
    console.log(arr);
    console.log(value);
    if (!value) {
      return true;
    } else if (arr.indexOf(value) !== -1) {
      message.error("不能有重复的名字！", 1);
      return true;
    } else if (!(value.length >= 1 && value.length <= 16)) {
      message.error("字符长度为2~16个！", 1);
      return true;
    }
    // else if (numberRe.test(value)) {
    //   message.error("不能为纯数字！", 1);
    //   return true;
    // } else if (!tagRe.test(value)) {
    //   message.error("仅支持中文、英文和数字！", 1);
    //   return true;
    // }
    return false;
  };

  // 当点击其他地方自动一级修改、二级添加及修改作判断
  disappearFn = callback => {
    let arrAll = this.arrFn();
    let { catalogArr, originCatalogArr } = this.state;
    catalogArr.forEach((item, index) => {
      if (item.modify) {
        let fIndex = arrAll.findIndex((val, i) => val === item.value);
        if (
          !(
            catalogArr[index].value.length <= 16 &&
            catalogArr[index].value.length >= 1 &&
            !numberRe.test(catalogArr[index].value) &&
            tagRe.test(catalogArr[index].value) &&
            fIndex === -1
          )
        ) {
          catalogArr[index].value = originCatalogArr[index].value;
        }
        catalogArr[index].modify = false;
      } else if (catalogArr[index].add) {
        if (arrAll.indexOf(item.addValue) === -1) {
          catalogArr[index].children.push({
            subModify: false,
            subValue: item.addValue
          });
        }
        catalogArr[index].addValue = "";
        catalogArr[index].add = false;
      } else {
        item.children.forEach((val, i) => {
          if (val.subModify) {
            let fIndex = arrAll.findIndex((val, i) => val === val.subValue);
            if (
              !(
                catalogArr[index].children[i].subValue.length <= 16 &&
                catalogArr[index].children[i].subValue.length >= 1 &&
                !numberRe.test(catalogArr[index].children[i].subValue) &&
                tagRe.test(catalogArr[index].children[i].subValue) &&
                fIndex === -1
              )
            ) {
              catalogArr[index].children[i].subValue =
                originCatalogArr[index].children[i].subValue;
            }
          }
          catalogArr[index].children[i].subModify = false;
        });
      }
    });
    originCatalogArr = [...JSON.parse(JSON.stringify(catalogArr))];
    this.setState({
      catalogArr,
      originCatalogArr
    });
    if (callback) {
      this.props.callback(catalogArr);
    }
  };

  // 输入框
  catalogChange = (e, type, firstIndex, secondIndex) => {
    let obj = {};
    let { catalogArr } = this.state;
    if (!type) {
      obj = {
        catalogValue: e.target.value
      };
    } else if (type === "firstModify") {
      catalogArr[firstIndex].value = e.target.value;
    } else if (type === "secondAdd") {
      catalogArr[firstIndex].addValue = e.target.value;
    } else if (type === "secondModify") {
      catalogArr[firstIndex].children[secondIndex].subValue = e.target.value;
    }
    this.setState({
      ...obj,
      catalogArr
    });
  };

  // 添加一级目录
  addFirstCatalog = e => {
    e.stopPropagation();
    let { catalogArr, catalogValue, originCatalogArr } = this.state;
    let arrAll = this.arrFn();
    let state = this.conditionFn(arrAll, catalogValue);
    this.disappearFn();
    if (state) return;
    catalogArr.push({
      value: catalogValue,
      fold: true,
      add: false,
      modify: false,
      addValue: "",
      children: []
    });
    originCatalogArr = [...JSON.parse(JSON.stringify(catalogArr))];
    // console.log(catalogArr);
    // console.log(originCatalogArr);
    this.setState({
      catalogArr,
      originCatalogArr,
      catalogValue: ""
    });
    this.props.callback(catalogArr);
  };

  // 添加二级目录
  addSecondCatalog = (e, index) => {
    e.stopPropagation();
    let { catalogArr } = this.state;
    this.disappearFn();
    catalogArr[index].fold = false;
    catalogArr[index].add = true;
    // console.log(catalogArr);
    this.setState(
      {
        catalogArr
      },
      () => {
        this[`secondAdd${index}`].focus();
      }
    );
  };

  // 折叠展开
  collapseFn = index => {
    let { catalogArr } = this.state;
    catalogArr[index].fold = catalogArr[index].fold ? false : true;
    this.setState({
      catalogArr
    });
  };

  // 重命名
  renameCatalog = (firstIndex, secondIndex) => {
    let { catalogArr } = this.state;
    this.disappearFn();
    // console.log(firstIndex);
    // console.log(secondIndex);
    if (secondIndex || secondIndex === 0) {
      catalogArr[firstIndex].children[secondIndex].subModify = true;
    } else {
      catalogArr[firstIndex].modify = true;
    }
    // console.log(catalogArr);
    this.setState(
      {
        catalogArr
      },
      () => {
        if (secondIndex || secondIndex === 0) {
          this[`secondModify${firstIndex}${secondIndex}`].focus();
        } else {
          this[`firstModify${firstIndex}`].focus();
        }
      }
    );
  };

  // 删除
  delCatalog = (firstIndex, secondIndex) => {
    let { catalogArr, originCatalogArr } = this.state;
    this.disappearFn();
    // console.log(firstIndex);
    // console.log(secondIndex);
    if (secondIndex || secondIndex === 0) {
      catalogArr[firstIndex].children.splice(secondIndex, 1);
    } else {
      catalogArr.splice(firstIndex, 1);
    }
    originCatalogArr = [...JSON.parse(JSON.stringify(catalogArr))];
    this.setState({
      catalogArr,
      originCatalogArr
    });
    this.props.callback(catalogArr);
  };

  // 一级修改、二级添加及修改
  pressEnter = (type, firstIndex, secondIndex) => {
    let arrAll = this.arrFn(firstIndex, secondIndex);
    let { catalogArr } = this.state;
    if (type === "firstModify") {
      let state = this.conditionFn(arrAll, catalogArr[firstIndex].value);
      if (state) return;
      catalogArr[firstIndex].modify = false;
    } else if (type === "secondAdd") {
      let state = this.conditionFn(arrAll, catalogArr[firstIndex].addValue);
      if (state) return;
      catalogArr[firstIndex].children.push({
        subValue: catalogArr[firstIndex].addValue,
        subModify: false
      });
      catalogArr[firstIndex].add = false;
      catalogArr[firstIndex].addValue = "";
    } else if (type === "secondModify") {
      let state = this.conditionFn(
        arrAll,
        catalogArr[firstIndex].children[secondIndex].subValue
      );
      if (state) return;
      catalogArr[firstIndex].children[secondIndex].subModify = false;
    }
    this.setState({
      catalogArr,
      originCatalogArr: [...JSON.parse(JSON.stringify(catalogArr))]
    });
    this.props.callback(catalogArr);
  };

  menu = (firstIndex, secondIndex) => {
    return (
      <Menu>
        <Menu.Item onClick={() => this.renameCatalog(firstIndex, secondIndex)}>
          重命名
        </Menu.Item>
        <Menu.Item onClick={() => this.delCatalog(firstIndex, secondIndex)}>
          删除目录
        </Menu.Item>
      </Menu>
    );
  };

  render() {
    const { catalogValue, originCatalogArr } = this.state;
    const { labelName } = this.props;
    return (
      <div className="add-catalog-component">
        <span className="ac-component-label">{labelName}</span>
        <div className="ac-component-content">
          <div className="acc-content-title">
            (仅支持中文、英文和数字，不支持特殊字符；不能为纯数字；字符长度2-16个)
          </div>
          <div className="acc-content-input-wrap">
            <Input
              value={catalogValue}
              className="acc-content-input"
              onChange={e => this.catalogChange(e)}
              onPressEnter={this.addFirstCatalog}
              addonAfter={<Icon type="plus" onClick={this.addFirstCatalog} />}
            />
            <Popover
              placement="rightTop"
              content={
                <div className="popover-newsubject">
                  <div className="title">
                    <span className="title-item">*</span>
                    目录命名规范（首字母为数字+名称）
                  </div>
                  <div className="first">1 一级目录的名称</div>
                  <div className="second">1.1 二级目录的名称</div>
                  {/* <div className="third">1.1.1 三级目录的名称</div> */}
                  <div className="first">2 一级目录的标题</div>
                  <div className="second">2.1 三级目录的名称</div>
                </div>
              }
            >
              <div className="acc-content-popover">
                <IconFont
                  icon="icon-documentation"
                  iconClass="accc-popover-icon"
                />
              </div>
            </Popover>
          </div>
          <ul className="acc-content-ul">
            {this.state.catalogArr.map((item, index) => (
              <li className="accc-ul-li" key={originCatalogArr[index].value}>
                <div className="acccu-li-first">
                  <div className="acccul-first-left">
                    <Icon
                      type="caret-right"
                      className={`accculf-left-icon ${
                        item.children.length ? "" : " hide"
                      }${item.fold ? "" : " accculf-left-icon-rotate"}`}
                      onClick={() => this.collapseFn(index)}
                    />
                    <div className="accculf-left-title">
                      <Input
                        value={item.value}
                        className={`video-input-common accculfl-title-input${
                          item.modify ? "" : " hide"
                        }`}
                        onPressEnter={() =>
                          this.pressEnter("firstModify", index)
                        }
                        onChange={e =>
                          this.catalogChange(e, "firstModify", index)
                        }
                        ref={input => (this[`firstModify${index}`] = input)}
                      />
                      <div
                        className={`accculfl-title-txt${
                          item.modify ? " hide" : ""
                        }`}
                      >
                        {item.value}
                      </div>
                    </div>
                  </div>
                  <div className="acccul-first-right">
                    <div
                      className="accculf-right-add video-add-component"
                      onClick={e => this.addSecondCatalog(e, index)}
                    >
                      <Icon type="plus" />
                    </div>
                    <Dropdown
                      overlay={this.menu(index)}
                      placement="topCenter"
                      getPopupContainer={() =>
                        document.getElementsByClassName(
                          `accculf-right-operate${index}`
                        )[0]
                      }
                      overlayClassName="accculf-right-dropdown video-dropdown-component"
                    >
                      <div
                        className={`video-operate-component accculf-right-operate accculf-right-operate${index}`}
                      >
                        <Icon type="ellipsis" />
                      </div>
                    </Dropdown>
                  </div>
                </div>
                <div
                  className={`acccu-li-second-wrap${item.fold ? " hide" : ""}`}
                >
                  <Input
                    value={item.addValue}
                    onPressEnter={() => this.pressEnter("secondAdd", index)}
                    onChange={e => this.catalogChange(e, "secondAdd", index)}
                    className={`video-input-common accculs-left-add${
                      item.add ? "" : " hide"
                    }`}
                    ref={input => (this[`secondAdd${index}`] = input)}
                  />
                  {item.children.map((val, i) => (
                    <div className="acccu-li-second" key={i}>
                      <div className="acccul-second-left">
                        <div
                          className={`accculs-left-txt${
                            val.subModify ? " hide" : ""
                          }`}
                        >
                          {val.subValue}
                        </div>
                        <Input
                          value={val.subValue}
                          onPressEnter={() =>
                            this.pressEnter("secondModify", index, i)
                          }
                          onChange={e =>
                            this.catalogChange(e, "secondModify", index, i)
                          }
                          className={`video-input-common accculs-left-input${
                            val.subModify ? "" : " hide"
                          }`}
                          ref={input =>
                            (this[`secondModify${index}${i}`] = input)
                          }
                        />
                      </div>
                      <Dropdown
                        overlay={this.menu(index, i)}
                        placement="topCenter"
                        getPopupContainer={() =>
                          document.getElementsByClassName(
                            `acccul-second-right${index}${i}`
                          )[0]
                        }
                        overlayClassName="accul-second-right-dropdown video-dropdown-component"
                      >
                        <div
                          className={`video-operate-component acccul-second-right acccul-second-right${index}${i}`}
                        >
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

class SelectAdd extends Component {
  state = {
    visible: false,
    product: "",
    productErr: ""
  };
  popoverFn = (type, bool) => {
    // 移除jquery添加的class
    let oAlert = document.getElementsByClassName("sa-component-popover")[0];
    if (oAlert) {
      oAlert.classList.remove("hide");
    }
    let { product, productErr } = this.state;
    if (type === "sure") {
      if (productErr || !product.length) return;
      this.props.addProduct(product);
    }
    this.setState({
      visible: bool
    });
  };
  productChange = e => {
    let value = e.target.value;
    let { productErr } = this.state;
    if (value.replace(/\s/, "").length === 0) {
      productErr = "";
    } else if (!(value.length <= 16 && value.length >= 1)) {
      productErr = "请输入1~16字符长度名称";
    } else if (/^[0-9]+$/.test(value)) {
      productErr = "不能为纯数字";
    } else {
      productErr = "";
    }
    this.setState({
      productErr,
      product: value.replace(/\s/, "")
    });
  };
  render() {
    const { labelName, selectAddBoxStyle, addBtn, arr, value, productChange } =
      this.props;
    const { visible, productErr, product } = this.state;
    return (
      <div className="select-add-component" style={{ ...selectAddBoxStyle }}>
        <span className="sa-component-label">{labelName}</span>
        <Select
          value={value}
          onChange={productChange}
          className="sa-component-select"
        >
          {arr.map((item, index) => (
            <Option value={item} key={item}>
              {item}
            </Option>
          ))}
        </Select>
        <Popover
          visible={visible}
          overlayClassName="sa-component-popover"
          placement="right"
          content={
            <div className="sac-popover-wrap">
              <Input
                value={product}
                className="sacp-wrap-input"
                placeholder="请输入1~16个字符长度名称"
                onChange={this.productChange}
              />
              <div className="sacp-wrap-error fail-color">{productErr}</div>
              <div className="sacp-wrap-btn">
                <div
                  className="sacpw-btn-cancel"
                  onClick={() => this.popoverFn("cancel", false)}
                >
                  取消
                </div>
                <div
                  className="sacpw-btn-sure"
                  onClick={() => this.popoverFn("sure", false)}
                >
                  确认
                </div>
              </div>
            </div>
          }
          trigger="click"
        >
          <div
            className={`sa-component-icon${addBtn ? "" : " hide"}`}
            onClick={() => this.popoverFn("show", true)}
          >
            <Icon type="plus" />
          </div>
        </Popover>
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
  AddCatalog,
  SelectAdd
};
