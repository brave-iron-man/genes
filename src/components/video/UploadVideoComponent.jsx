import React, { PureComponent, Component } from "react";
import { Input, Tag, Icon, Tooltip, Select, message } from "antd";
import $ from "jquery";
import {
  VideoInput,
  VideoInputUpload,
  VideoTextArea,
  VideoCharge,
  VideoRadioGroup,
  VideoCover,
  AddTags,
  SelectAdd
} from "./VideoComponent";
import api from "../../fetch/cloudClass";
import { history } from "../../App";
import "../../style/uploadVideo";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import { clear } from "echarts/lib/util/throttle";
const { Option } = Select;
const re = /^[0-9]+$/;
const numberRe = /^[0-9]*$/;
const chargeRe = /^([0]|([0]\.)|([0]\.[0-9]{1,2})|([1-9][0-9]{0,3}))$/;
const tagRe = /^[0-9a-zA-Z\u4e00-\u9fa5]+$/;
const radioArr = [
  {
    name: "是",
    value: true
  },
  {
    name: "否",
    value: false
  }
];
const videoType = [
  {
    name: "专题视频",
    value: true
  },
  {
    name: "单个视频",
    value: false
  }
];

const reSetName = (name, url) => {
  let arr = url.split("?");
  arr = arr[0].split(".");
  return name + "." + arr[arr.length - 1];
};

export default class UploadVideo extends Component {
  state = {
    nameValue: "", // 视频名称
    nameErr: "",
    introduce: "", // 视频介绍
    isFree: false, // 是否免费
    charge: "", // 视频费用
    type: true, // 视频类型
    subject: "", // 专题类别
    subjectArr: [],
    title: "请选择", // 一级标题
    titleArr: [],
    subTitle: "请选择", // 二级标题
    subTitleArr: [],
    productArr: [],
    productValue: "",
    tagsArr: [
      {
        checked: false,
        value: "平台操作",
        disabled: true
      },
      {
        checked: false,
        value: "报告解读",
        disabled: true
      },
      {
        checked: false,
        value: "案例解析",
        disabled: true
      },
      {
        checked: false,
        value: "研究指南",
        disabled: true
      }
    ],
    introduceBool: false,
    chargeBool: false,
    uploadValue: "",
    uploadBool: false,
    tagValue: "",
    inputErr: "",
    newTag: false,
    coverValue: "",
    coverArr: [],
    uploadType: "",
    start: true,
    reSet: false,
    videoId: ""
  };
  componentDidMount() {
    const { state } = this.props.location;
    const { tagsArr } = this.state;
    if (state && state.type !== "new") {
      state.video_tag.forEach((val, i) => {
        tagsArr.forEach((item, index) => {
          if (val === item.value) {
            tagsArr[index].checked = true;
          }
        });
        let fIndex = tagsArr.findIndex((item, index) => item.value === val);
        if (fIndex === -1) {
          tagsArr.push({
            checked: true,
            value: val,
            disabled: false
          });
        }
      });
      this.setState({
        tagsArr,
        nameValue: state.video_name,
        introduce: state.video_intro,
        isFree: state.is_free,
        charge: state.price,
        type: state.is_special,
        subTitle: state.second_class ? state.second_class : "请选择",
        uploadValue: reSetName(state.video_name, state.play_url)
      });
    }
    this.subiectContent({ parent: null }, "subject");
    this.productList();
    // this.tagList();
    this.defaultSurface();
    $(document).bind("click", e => {
      // let product = $(".sa-component-popover");
      // let productAdd = $(".sa-component-icon");
      let input = $(".atc-content-input");
      let add = $(".atc-content-btn");
      if (
        !input.is(e.target) &&
        input.has(e.target).length === 0 &&
        !add.is(e.target) &&
        add.has(e.target).length === 0
      ) {
        this.setState({
          tagValue: "",
          newTag: false
        });
      }
      // if (
      //   !product.is(e.target) &&
      //   product.has(e.target).length === 0 &&
      //   !productAdd.is(e.target) &&
      //   productAdd.has(e.target).length === 0
      // ) {
      //   $(".sa-component-popover").addClass("hide");
      // }
      e.stopPropagation();
    });

    // $(".atc-content-input input").on("compositionstart", function(e) {
    //   console.log("start");
    // });
    // $(".atc-content-input input").on("compositionupdate", function(e) {
    //   console.log("update");
    // });
    // $(".atc-content-input input").on("compositionend", function(e) {
    //   console.log(e.target.value);
    //   console.log("end");
    // });
  }

  componentWillUnmount() {
    $(document).unbind("click");
  }

  // 单选框类
  radioFn = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  // 选择框类
  selectFn = (name, value) => {
    let obj = {};
    if (name === "subject") {
      obj.title = "请选择";
      this.subiectContent({ parent: value }, "title");
    } else if (name === "title") {
      obj.subTitle = "请选择";
      this.subiectContent({ parent: value }, "subTitle");
    }
    this.setState({
      ...obj,
      [name]: value
    });
  };

  // 新建专题
  newSubject = () => {
    history.push({
      pathname: "/video/project",
      state: {
        to_project: this.state.productValue,
        subjectArr: this.state.subjectArr
      }
    });
  };

  // 输入框类
  inputFn = (name, value) => {
    let obj = {};
    if (name === "nameValue") {
      if (
        value.replace(/\s/, "").length === 0 ||
        (value.length <= 16 &&
          value.length >= 1 &&
          !re.test(value) &&
          tagRe.test(value))
      ) {
        obj.nameErr = "";
      } else {
        obj.nameErr = "请输入正确的视频名称";
      }
    } else if (name === "introduce") {
      obj.introduceBool = false;
      if (value.length > 100) {
        return;
      }
    } else if (name === "charge") {
      if (!value.length) {
        obj.chargeBool = false;
      } else if (chargeRe.test(value)) {
        obj.chargeBool = false;
      } else {
        return;
      }
    }
    this.setState({
      ...obj,
      [name]: value.replace(/\s/g, "")
    });
  };

  // 选择产品
  productChange = value => {
    this.setState({
      productValue: value
    });
  };

  // 添加产品
  addProduct = value => {
    let { productArr } = this.state;
    productArr.unshift(value);
    this.setState({
      productArr
    });
  };

  // 文件上传
  selectFile = params => {
    console.log(params);
    this.setState({
      videoId: params.videoId,
      uploadBool: false,
      uploadType: params.type === "cloud" ? "yun" : "local",
      reSet: true,
      uploadValue: params.path
    });
  };

  // 选中标签
  selectTags = index => {
    let tagsArr = [...JSON.parse(JSON.stringify(this.state.tagsArr))];
    tagsArr[index].checked = tagsArr[index].checked ? false : true;
    let arr = tagsArr.filter((item, index) => item.checked === true);
    if (arr.length > 3) {
      return;
    }
    this.setState({
      tagsArr
    });
  };

  // 删除标签
  delTags = (e, index) => {
    e.stopPropagation();
    let { tagsArr } = this.state;
    tagsArr.splice(index, 1);
    this.setState({
      tagsArr
    });
  };

  // 添加标签
  addClick = params => {
    if (this.state.tagsArr.length >= 20) return;
    this.setState(
      {
        newTag: true
      },
      () => {
        params.input.focus();
      }
    );
  };

  // 标签名
  tagChange = e => {
    let { inputErr, tagsArr, tagValue } = this.state;
    // let index = tagsArr.findIndex(
    //   (item, index) => item.value === e.target.value
    // );
    // if (index !== -1) {
    //   inputErr = "标签名不能相同";
    // } else if (tagRe.test(e.target.value) && e.target.value.length < 2) {
    //   inputErr = "标签名为2~6个字符";
    // } else if (
    //   numberRe.test(e.target.value) &&
    //   e.target.value.length >= 2 &&
    //   e.target.value.length <= 6
    // ) {
    //   inputErr = "不能为纯数字！";
    // } else if (
    //   !e.target.value ||
    //   (tagRe.test(e.target.value) &&
    //     e.target.value.length >= 2 &&
    //     e.target.value.length <= 6)
    // ) {
    //   inputErr = "";
    // } else if (
    //   e.target.value.length > 6 &&
    //   tagRe.test(e.target.value) &&
    //   !numberRe.test(e.target.value)
    // ) {
    //   console.log(1111);
    //   this.setState({
    //     inputErr: "",
    //     tagValue: e.target.value.substr(0, 6)
    //   });
    //   return;
    // } else {
    //   console.log(22);
    //   return;
    // }
    // console.log(33);
    // console.log(e.target.value);
    // if (e.target.value > 6) return;
    // this.setState({
    //   inputErr,
    // tagValue: e.target.value.replace(/\s/, "").substr(0, 6)
    // });
    // if (/^[\u4e00-\u9fa5]+$/.test(e.target.value)) {
    //   console.log(e.target.value);
    //   this.setState({
    //     tagValue: e.target.value.replace(/\s/, "").substr(0, 6)
    //   });
    // } else {
    //   console.log(e.target.value);
    //   this.setState({
    //     tagValue: e.target.value.replace(/\s/, "").substr(0, 6)
    //   });
    // }
    this.setState({
      tagValue: e.target.value
    });
  };

  // 保存标签
  pressEnter = () => {
    let { tagsArr, tagValue, newTag, inputErr } = this.state;
    if (inputErr) return;
    tagsArr.push({
      value: tagValue,
      disabled: false,
      checked: false
    });
    this.setState({
      tagValue: "",
      newTag: false,
      tagsArr
    });

    // this.addTagFn(tagValue);
  };

  // 替换封面
  replaceCover = img => {
    this.setState({
      coverValue: img
    });
  };

  // 封面选择
  coverChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  // 还原文件
  reSetFile = () => {
    let { video_name, play_url } = this.props.location.state;
    this.setState({
      reSet: false,
      uploadValue: reSetName(video_name, play_url)
    });
  };

  // 产品列表
  productList = () => {
    const { state } = this.props.location;
    handleFetchGet(api.product_list)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            productValue:
              state && state.type !== "new"
                ? state.to_project
                : res.data.product_list[0],
            productArr: res.data.product_list
          });
        }
      })
      .catch(err => {});
  };

  // 专题目录
  subiectContent = (params, type) => {
    const { state } = this.props.location;
    handleFetchPostJson(api.subiect_content, {
      ...params
    })
      .then(res => {
        if (res.data.code === 2000) {
          if (type === "subject") {
            this.setState({
              subject: state
                ? state.special_class
                  ? state.special_class
                  : res.data.content_list[0]
                : res.data.content_list[0],
              subjectArr: res.data.content_list
            });
            if (res.data.content_list.length) {
              this.subiectContent(
                { parent: res.data.content_list[0] },
                "title"
              );
            }
          } else if (type === "title") {
            let titleObj = {};
            if (state && state.first_class) {
              titleObj = {
                title: state.first_class
              };
            }
            this.setState({
              ...titleObj,
              titleArr: res.data.content_list
            });
          } else if (type === "subTitle") {
            this.setState({
              subTitleArr: res.data.content_list
            });
          }
        }
      })
      .catch(err => {});
  };

  // 标签列表
  tagList = () => {
    let { tagsArr } = this.state;
    const { state } = this.props.location;
    handleFetchGet(api.tag_list)
      .then(res => {
        if (res.data.code === 2000) {
          res.data.tag_list.forEach((item, index) => {
            let findeIn = tagsArr.findIndex((val, i) => val.value === item);
            if (findeIn === -1) {
              tagsArr.push({
                value: item,
                disabled: true,
                checked: false
              });
            }
          });
          if (state && state.type !== "new") {
            tagsArr.forEach((item, index) => {
              state.video_tag.forEach((val, i) => {
                if (item.value === val) {
                  tagsArr[index].checked = true;
                }
              });
            });
          }
          this.setState({
            tagsArr
          });
        }
      })
      .catch(err => {});
  };
  // 添加标签接口
  addTagFn = value => {
    handleFetchPostJson(api.add_tag, {
      tag_name: value
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.tagList();
        } else {
          message.error("添加失败！");
        }
      })
      .catch(err => {});
  };

  // 默认封面
  defaultSurface = () => {
    const { state } = this.props.location;
    handleFetchGet(`${api.default_surface}?type=video`)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            coverArr: [res.data.default1, res.data.default2, res.data.default3],
            coverValue:
              state && state.type !== "new" ? state.surface : res.data.default1
          });
        }
      })
      .catch(err => {});
  };

  // 立即上传
  singleVideo = () => {
    let {
      nameValue,
      nameErr,
      introduce,
      isFree,
      charge,
      type,
      subject,
      title,
      subTitle,
      productValue,
      introduceBool,
      chargeBool,
      uploadValue,
      coverValue,
      tagsArr,
      uploadType,
      start,
      reSet,
      videoId
    } = this.state;
    const { state } = this.props.location;
    let arr = tagsArr.filter((item, index) => item.checked === true);
    if (!start) {
      return;
    } else if (!nameValue || nameErr) {
      message.error("请输入正确的视频名称！");
      this.setState({
        nameErr: "请输入正确的视频名称"
      });
      return;
    } else if (!productValue) {
      message.error("请选择所属产品！");
      return;
    } else if (!introduce) {
      this.setState({
        introduceBool: true
      });
      message.error("请填写视频介绍！");
      return;
    } else if (!isFree && !Number(charge)) {
      message.error("请填写视频费用！");
      this.setState({
        chargeBool: true
      });
      return;
    } else if (type && !subject) {
      message.error("请选择专题类别！");
      return;
    } else if (type && title === "请选择") {
      message.error("请选择一级分类！");
      return;
    } else if (!uploadValue) {
      message.error("请选择文件上传！");
      this.setState({
        uploadBool: true
      });
      return;
    } else if (!arr.length) {
      message.error("请选择视频标签！");
      return;
    } else if (!coverValue) {
      message.error("请选择视频封面！");
      return;
    } else if (uploadType === "local" && !videoId) {
      message.error("请上传视频！");
      return;
    }
    this.setState({
      start: false
    });
    let classObj = {};
    if (type) {
      classObj = {
        special_class: subject,
        first_class: title
      };
      if (subTitle !== "请选择") {
        classObj.second_class = subTitle;
      } else {
        classObj.second_class = null;
      }
    } else {
      classObj = {
        special_class: null,
        first_class: null,
        second_class: null
      };
    }
    let tag_list = [];
    arr.forEach((item, index) => {
      tag_list.push(item.value);
    });
    if (state && state.type !== "new") {
      let obj = {};
      if (reSet) {
        obj = {
          upload_type: uploadType,
          video_file: uploadType === "yun" ? uploadValue : videoId
        };
      }
      // 编辑
      handleFetchPostJson(api.video_update, {
        raw_video_id: state.video_id,
        video_name: nameValue,
        product_class: productValue,
        video_intro: introduce,
        is_free: isFree,
        is_special: type,
        tag_list,
        price: isFree ? 0 : Number(charge),
        surface: coverValue,
        ...classObj,
        ...obj
      })
        .then(res => {
          if (res.data.code === 2000) {
            message.success("保存成功！", 1, () => {
              history.push("/video/manage");
            });
          } else {
            message.error("保存失败，请重新提交！");
          }
          this.setState({
            start: true
          });
        })
        .catch(err => {
          this.setState({
            start: true
          });
        });
    } else {
      // 上传
      // if (uploadType === "local" && !videoId) return;
      handleFetchPostJson(api.single_video, {
        video_name: nameValue,
        product_class: productValue,
        video_instro: introduce,
        is_free: isFree,
        is_special: type,
        video_file: uploadType === "yun" ? uploadValue : videoId,
        tag_list,
        price: isFree ? 0 : Number(charge),
        surface: coverValue,
        upload_type: uploadType,
        ...classObj
      })
        .then(res => {
          if (res.data.code === 2000) {
            message.success("上传成功！", 1, () => {
              history.push("/video/manage");
            });
          } else {
            message.error("上传失败，请重新上传！");
          }
          this.setState({
            start: true
          });
        })
        .catch(err => {
          this.setState({
            start: true
          });
        });
    }
  };

  render() {
    const { state } = this.props.location;
    const {
      isFree,
      charge,
      subject,
      title,
      subTitle,
      nameErr,
      nameValue,
      introduce,
      tagsArr,
      tagValue,
      newTag,
      inputErr,
      coverArr,
      coverValue,
      productArr,
      productValue,
      introduceBool,
      chargeBool,
      uploadValue,
      subjectArr,
      titleArr,
      subTitleArr,
      uploadBool,
      start
    } = this.state;
    return (
      <div className="upload-video-wrap">
        <div className="uv-wrap-top"></div>
        <div className="uv-wrap-title">
          {!state || state.type === "new" ? "上传视频" : "编辑视频"}
        </div>
        <div className="uv-wrap-content">
          <VideoInput
            labelName="视频名称"
            placeholder="请输入视频名称"
            videoStyle={{ marginTop: 20 }}
            value={nameValue}
            content={[
              "不能包含空格特殊字符，不能为纯数字",
              "长度范围：1-16个字符"
            ]}
            popover={true}
            onChange={e => this.inputFn("nameValue", e.target.value)}
          />

          <div
            style={{ marginLeft: 76, height: 20, lineHeight: "20px" }}
            className="fail-color"
          >
            {nameErr}
          </div>
          <SelectAdd
            // addBtn={!state || state.type === "new" ? true : false}
            labelName="所属产品"
            arr={productArr}
            value={productValue}
            addProduct={this.addProduct}
            productChange={this.productChange}
            selectAddBoxStyle={{ marginBottom: 20 }}
          />
          <VideoTextArea
            value={introduce}
            labelName="视频介绍"
            failBool={introduceBool}
            placeholder="请输入视频介绍内容"
            onChange={e => this.inputFn("introduce", e.target.value)}
          />
          <VideoCharge
            labelName="是否免费"
            addonBefore="视频费用"
            radioArr={radioArr}
            failBool={chargeBool}
            radioValue={isFree}
            inputValue={charge}
            placeholder="0~10000"
            onChange={e => this.radioFn("isFree", e.target.value)}
            inputOnChange={e => this.inputFn("charge", e.target.value)}
          />
          <VideoRadioGroup
            labelName="视频类型"
            radioArr={videoType}
            value={this.state.type}
            onChange={e => this.radioFn("type", e.target.value)}
          />
          <div className={`uvw-content-type${this.state.type ? "" : " hide"}`}>
            <div className="uvwc-type-title">专题类别</div>
            <div className="uvwc-type-select">
              <Select
                value={subject}
                onChange={value => this.selectFn("subject", value)}
                className="uvwct-select-left"
                placeholder="请选择"
              >
                {subjectArr.map((item, index) => (
                  <Option value={item} key={item}>
                    {item}
                  </Option>
                ))}
              </Select>
              <div
                className={`uvwct-select-right${
                  !state || state.type === "new" ? "" : " hide"
                }`}
                onClick={this.newSubject}
              >
                <Icon type="plus" className="uvwcts-right-icon" />
                <span className="uvwcts-right-txt">新建专题</span>
              </div>
            </div>
            <div className="uvwc-type-classify">
              <div className="uvwct-classify-first">
                <div className="uvwctc-first-title">一级分类</div>
                <Select
                  value={title}
                  onChange={value => this.selectFn("title", value)}
                  className="uvwctc-first-select"
                  placeholder="请选择"
                >
                  {titleArr.map((item, index) => (
                    <Option value={item} key={item}>
                      {item}
                    </Option>
                  ))}
                </Select>
              </div>
              <div className="uvwct-classify-second">
                <div className="uvwctc-second-title">二级分类</div>
                <Select
                  value={subTitle}
                  onChange={value => this.selectFn("subTitle", value)}
                  className="uvwctc-second-select"
                  placeholder="请选择"
                >
                  {subTitleArr.map((item, index) => (
                    <Option value={item} key={item}>
                      {item}
                    </Option>
                  ))}
                </Select>
              </div>
            </div>
          </div>

          <div className="uvw-content-file">
            <VideoInputUpload
              labelName={
                !state || state.type === "new" ? "文件上传" : "替换视频"
              }
              disabled={true}
              type={state ? state.type : "new"}
              value={uploadValue}
              nameValue={nameValue}
              introduce={introduce}
              reSetFile={this.reSetFile}
              uploadBool={uploadBool}
              selectFile={this.selectFile}
            />
          </div>

          <AddTags
            labelName="视频标签"
            tagsArr={tagsArr}
            value={tagValue}
            newTag={newTag}
            selectTags={this.selectTags}
            delTags={this.delTags}
            addClick={this.addClick}
            tagChange={this.tagChange}
            tagkeyUp={this.tagkeyUp}
            pressEnter={this.pressEnter}
            inputErr={inputErr}
          />
          <VideoCover
            coverArr={coverArr}
            value={coverValue}
            labelName="视频封面"
            type="video"
            replaceCover={this.replaceCover}
            onChange={e => this.coverChange("coverValue", e.target.value)}
          />
          <div className="uvw-content-btn" onClick={this.singleVideo}>
            {!state || state.type === "new"
              ? start
                ? "立即上传"
                : "上传中"
              : start
              ? "保存"
              : "保存中"}
          </div>
        </div>
      </div>
    );
  }
}
