import React, { PureComponent, Component } from "react";
import { Input, Tag, Icon, Tooltip, Select } from "antd";
import $ from "jquery";
import {
  VideoInput,
  VideoInputUpload,
  SelectAdd,
  VideoTextArea,
  VideoCharge,
  VideoRadioGroup,
  VideoCover,
  AddCatalog
} from "./VideoComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import api from "../../fetch/cloudClass";
import { history } from "../../App";
import "../../style/uploadVideo";
const re = /^[0-9]+$/;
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
    value: "1"
  },
  {
    name: "单个视频",
    value: "2"
  }
];

let timer = null;
export default class UploadVideo extends Component {
  state = {
    subject: "", // 新建专题
    subjectErr: "",
    introduce: "", // 专题介绍
    introduceBool: false,
    productValue: "",
    productArr: [],
    isFree: false, // 是否免费
    charge: "", // 视频费用
    chargeBool: false,
    coverValue: "1",
    coverArr: [
      {
        value: "1",
        url: require("../../image/chart.png")
      },
      {
        value: "2",
        url: require("../../image/chart.png")
      },
      {
        value: "3",
        url: require("../../image/chart.png")
      }
    ]
  };

  componentDidMount() {
    this.productList();
    this.defaultSurface();
    // let product = $(".sa-component-popover");
    // let productAdd = $(".sa-component-icon");
    // $(document).bind("click", e => {
    //   if (
    //     !product.is(e.target) &&
    //     $(e.target).parents(".sa-component-popover").length === 0 &&
    //     !productAdd.is(e.target) &&
    //     productAdd.has(e.target).length === 0
    //   ) {
    //     $(".sa-component-popover").addClass("hide");
    //   }
    //   e.stopPropagation();
    // });
  }
  componentWillUnmount() {
    // $(document).unbind("click");
    clearTimeout(timer);
  }

  // 新建专题、专题介绍
  inputFn = (name, value) => {
    let obj = {};
    if (name === "subject") {
      if (
        value.replace(/\s/, "").length === 0 ||
        (value.length <= 16 && value.length >= 1 && !re.test(value))
      ) {
        obj.subjectErr = "";
        clearTimeout(timer);
        timer = setTimeout(() => {
          clearTimeout(timer);
          if (value.length >= 2) {
            this.subjectUnique(value);
          }
        }, 1000);
      } else {
        obj.subjectErr = "请输入正确的视频名称";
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

  // 添加产品
  addProduct = value => {
    let { productArr } = this.state;
    productArr.unshift(value);
    this.setState({
      productArr
    });
  };

  // 选择产品
  productChange = value => {
    this.setState({
      productValue: value
    });
  };

  // 单选框类
  radioFn = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  // 封面选择
  coverChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  // 替换封面
  replaceCover = img => {
    this.setState({
      coverValue: img
    });
  };

  // 校验专题唯一性
  subjectUnique = value => {
    handleFetchPostJson(api.subject_unique, {
      sname: value
    })
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            subjectErr: res.data.message
          });
        }
      })
      .catch(err => {});
  };

  // 产品列表
  productList = () => {
    const { state } = this.props.location;
    handleFetchGet(api.product_list)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            productValue: state ? state.to_project : res.data.product_list[0],
            productArr: res.data.product_list
          });
        }
      })
      .catch(err => {});
  };

  // 默认封面
  defaultSurface = () => {
    const { state } = this.props.location;
    handleFetchGet(`${api.default_surface}?type=subject`)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            coverArr: [res.data.default1, res.data.default2, res.data.default3],
            coverValue: res.data.default1
          });
        }
      })
      .catch(err => {});
  };

  render() {
    const {
      subject,
      subjectErr,
      productArr,
      productValue,
      introduce,
      introduceBool,
      isFree,
      charge,
      chargeBool,
      coverArr,
      coverValue
    } = this.state;
    return (
      <div className="upload-video-wrap">
        <div className="uv-wrap-top"></div>
        <div className="uv-wrap-title">新建专题</div>
        <div className="uv-wrap-content">
          <VideoInput
            labelName="专题名称"
            value={subject}
            content={[
              "不能包含空格特殊字符，不能为纯数字",
              "长度范围：1-16个字符"
            ]}
            popover={true}
            placeholder="请输入专题名称"
            onChange={e => this.inputFn("subject", e.target.value)}
            videoStyle={{ marginTop: 20 }}
          />
          <div
            style={{ marginLeft: 76, height: 20, lineHeight: "20px" }}
            className="fail-color"
          >
            {subjectErr}
          </div>
          <SelectAdd
            addBtn={false}
            labelName="所属产品"
            arr={productArr}
            value={productValue}
            addProduct={this.addProduct}
            productChange={this.productChange}
            selectAddBoxStyle={{ marginBottom: 20 }}
          />

          <VideoTextArea
            labelName="专题介绍"
            value={introduce}
            failBool={introduceBool}
            onChange={e => this.inputFn("introduce", e.target.value)}
            placeholder="请输入专题介绍"
          />
          <VideoCharge
            labelName="是否免费"
            addonBefore="视频费用"
            failBool={chargeBool}
            radioArr={radioArr}
            radioValue={isFree}
            inputValue={charge}
            placeholder="0~10000"
            onChange={e => this.radioFn("isFree", e.target.value)}
            inputOnChange={e => this.inputFn("charge", e.target.value)}
          />
          <AddCatalog />
          <VideoCover
            type="subject"
            coverArr={coverArr}
            value={coverValue}
            labelName="视频封面"
            onChange={e => this.coverChange("coverValue", e.target.value)}
            replaceCover={this.replaceCover}
          />
          <div className="uvw-content-btn">保存</div>
        </div>
      </div>
    );
  }
}
