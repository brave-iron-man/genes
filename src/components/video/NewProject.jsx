import React, { PureComponent, Component } from "react";
import { Input, Tag, Icon, Tooltip, Select, message } from "antd";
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
const chargeRe = /^([0]|([0]\.)|([0]\.[0-9]{1,2})|([1-9][0-9]{0,3}))$/;
const tagRe = /^[0-9a-zA-Z\u4e00-\u9fa5]+$/;
const radioArr = [
  {
    name: "是",
    value: true,
    disabled: false
  },
  {
    name: "否",
    value: false,
    disabled: true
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
    isFree: true, // 是否免费
    charge: "", // 视频费用
    chargeBool: false,
    coverValue: "",
    coverArr: [],
    catalog: [],
    start: false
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

  catalogFn = () => {
    let arr = [];
    let { catalog } = this.state;
    catalog.forEach((item, index) => {
      arr.push(item.value);
      item.children.forEach((val, i) => {
        arr.push(val.subValue);
      });
    });
    return arr;
  };
  // 新建专题、专题介绍
  inputFn = (name, value) => {
    let obj = {};
    if (name === "subject") {
      if (
        value.replace(/\s/, "").length === 0 ||
        (value.length <= 16 && value.length >= 1)
        // !re.test(value) &&
        // tagRe.test(value)
      ) {
        if (this.catalogFn().indexOf(value) !== -1) {
          obj.subjectErr = "专题名称已存在！";
        } else {
          obj.subjectErr = "";
          clearTimeout(timer);
          timer = setTimeout(() => {
            clearTimeout(timer);
            if (value.length >= 2) {
              this.subjectUnique(value);
            }
          }, 1000);
        }
      } else {
        obj.subjectErr = "请输入正确的专题名称";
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

  // 获取catalog
  getCatalog = arr => {
    this.setState({
      catalog: arr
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

  // 保存
  save = () => {
    let {
      subject,
      subjectErr,
      introduce,
      introduceBool,
      productValue,
      isFree,
      charge,
      chargeBool,
      catalog,
      coverValue,
      start
    } = this.state;

    if (start) return;
    if (!subject.length || subjectErr) {
      message.error("请输入正确的专题名称！");
      this.setState({
        subjectErr: "请输入正确的专题名称！"
      });
      return;
    } else if (!productValue) {
      message.error("请选择所属产品！");
      return;
    } else if (!introduce) {
      message.error("请输入专题介绍！");
      this.setState({
        introduceBool: true
      });
      return;
    } else if (!isFree && !charge) {
      message.error("请输入正确的视频费用！");
      this.setState({
        chargeBool: true
      });
      return;
    } else if (!catalog.length) {
      message.error("专题目录不能为空！");
      return;
    } else if (!coverValue) {
      message.error("请选择专题封面！");
      return;
    }
    this.setState({
      start: true
    });
    let content = [];
    catalog.forEach((item, index) => {
      content.push({
        second_class: item.value
      });
      if (item.children.length) {
        content[index].third_class = [];
        item.children.forEach((val, i) => {
          content[index].third_class.push(val.subValue);
        });
      }
    });
    handleFetchPostJson(api.create_subiect, {
      sname: subject,
      intro: introduce,
      is_free: isFree,
      price: isFree ? 0 : Number(charge),
      surface: coverValue,
      content,
      product_class: productValue
    })
      .then(res => {
        if (res.data.code === 2000) {
          message.success("新建成功！", 0.5, () => {
            history.push("/video/upload");
          });
        } else {
          message.error(res.data.message);
          this.setState({
            subject: ""
          });
        }
        this.setState({
          start: false
        });
      })
      .catch(err => {
        this.setState({
          start: false
        });
      });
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
      coverValue,
      start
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
          <AddCatalog
            labelName="专题目录"
            subject={subject}
            callback={this.getCatalog}
            subjectArr={this.props.location.state.subjectArr}
          />
          <VideoCover
            width={380}
            height={200}
            btnTxt="上传封面"
            type="subject"
            coverArr={coverArr}
            value={coverValue}
            labelName="专题封面"
            onChange={e => this.coverChange("coverValue", e.target.value)}
            replaceCover={this.replaceCover}
          />
          <div className="uvw-content-btn" onClick={this.save}>
            {start ? "保存中" : "保存"}
          </div>
        </div>
      </div>
    );
  }
}
