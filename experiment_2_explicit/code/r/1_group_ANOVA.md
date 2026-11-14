---
title: "Experiment 2 (explicit): group ANOVA"
output: github_document
---


``` r
options(width = 120)
library(ez)
library(dplyr)
library(tidyr)
library(ggplot2)
library(afex)
library(emmeans)
```


``` r
experiment_folder <- file.path("..", "..")
experiment_name   <- "Experiment 2 (explicit)"

group_folder <- file.path(experiment_folder, "dataset", "group_data")

median_file  <- file.path(group_folder, "group_median_long.tsv")
benefit_file <- file.path(group_folder, "group_benefit.tsv")
```


``` r
median_rt <- read.delim(median_file)

median_rt$sub       <- factor(median_rt$sub)
median_rt$group     <- factor(median_rt$group)
median_rt$frequency <- factor(median_rt$frequency)
median_rt$valid     <- factor(median_rt$valid)
head(median_rt)
```

```
##          sub group frequency valid rt_median
## 1 sub-01-old   old        hf     1     973.0
## 2 sub-01-old   old        hf     0    2152.0
## 3 sub-01-old   old        lf     1    1104.5
## 4 sub-01-old   old        lf     0    1848.5
## 5 sub-02-old   old        hf     1    1856.5
## 6 sub-02-old   old        hf     0    2416.5
```

``` r
anova_result <- ezANOVA(
  data     = median_rt,
  dv       = rt_median,
  wid      = sub,
  within   = .(frequency, valid),
  between  = .(group),
  detailed = TRUE,
  type     = 3
)
anova_result$ANOVA
```

```
##                  Effect DFn DFd          SSn        SSd          F            p p<.05         ges
## 1           (Intercept)   1  40 284258100.60 14983333.1 758.864799 1.260495e-27     * 0.936363424
## 2                 group   1  40  47476770.72 14983333.1 126.745553 5.684132e-14     * 0.710779565
## 3             frequency   1  40    454064.02   871058.0  20.851150 4.661769e-05     * 0.022964254
## 5                 valid   1  40   3200496.10  3189499.1  40.137916 1.595865e-07     * 0.142123771
## 4       group:frequency   1  40     38614.34   871058.0   1.773216 1.905236e-01       0.001994831
## 6           group:valid   1  40   1083696.72  3189499.1  13.590808 6.745257e-04     * 0.053116459
## 7       frequency:valid   1  40    143968.60   274690.4  20.964486 4.484402e-05     * 0.007397212
## 8 group:frequency:valid   1  40    165001.34   274690.4  24.027242 1.618445e-05     * 0.008468737
```

# Benefit


``` r
benefit_wide <- read.delim(benefit_file)

benefit <- benefit_wide %>%
  select(sub   = group.subject,
         group = group,
         hf    = hf_benefit_median,
         lf    = lf_benefit_median) %>%
  pivot_longer(cols = c(hf, lf), names_to = "frequency", values_to = "benefit")

benefit$sub       <- factor(benefit$sub)
benefit$group     <- factor(benefit$group)
benefit$frequency <- factor(benefit$frequency)
head(benefit)
```

```
## # A tibble: 6 × 4
##   sub        group frequency benefit
##   <fct>      <fct> <fct>       <dbl>
## 1 sub-01-old old   hf           1179
## 2 sub-01-old old   lf            744
## 3 sub-02-old old   hf            560
## 4 sub-02-old old   lf            384
## 5 sub-03-old old   hf            545
## 6 sub-03-old old   lf             81
```


``` r
benefit$frequency <- factor(benefit$frequency, levels = c("hf", "lf"))
benefit_vs_zero <- data.frame()
hf_vs_lf        <- data.frame()
```


``` r
for (g in levels(benefit$group)) {

  one_group <- droplevels(benefit[benefit$group == g, ])

  fit_group <- aov_ez(
    id     = "sub",
    dv     = "benefit",
    data   = one_group,
    within = "frequency",
    type   = 3
  )

  emm_freq <- emmeans(fit_group, ~ frequency, model = "multivariate")

  vs_zero <- as.data.frame(test(emm_freq, null = 0))
  vs_zero$group <- g

  hf_lf <- as.data.frame(contrast(emm_freq, method = "pairwise", adjust = "none"))
  hf_lf$group <- g

  benefit_vs_zero <- rbind(benefit_vs_zero, vs_zero)
  hf_vs_lf <- rbind(hf_vs_lf, hf_lf)
}
```


``` r
benefit_vs_zero$p_fdr <- p.adjust(benefit_vs_zero$p.value, method = "BH")
hf_vs_lf$p_fdr        <- p.adjust(hf_vs_lf$p.value, method = "BH")

# SD = SE * sqrt(n), with n = df + 1
benefit_vs_zero$SD <- benefit_vs_zero$SE * sqrt(benefit_vs_zero$df + 1)
hf_vs_lf$SD        <- hf_vs_lf$SE * sqrt(hf_vs_lf$df + 1)

benefit_vs_zero
```

```
##  frequency emmean   SE df t.ratio p.value group    p_fdr    SD
##  hf           558 95.4 20   5.847 <0.0001 old   1.47e-05 437.2
##  lf           315 81.8 20   3.855  0.0010 old   9.88e-04 375.0
##  hf           111 16.5 20   6.746 <0.0001 young 5.84e-06  75.6
##  lf           120 20.6 20   5.808 <0.0001 young 1.47e-05  94.3
```

``` r
hf_vs_lf
```

```
##  contrast estimate   SE df t.ratio p.value group    p_fdr    SD
##  hf - lf    242.45 48.1 20   5.039 <0.0001 old   0.000126 220.5
##  hf - lf     -8.26 17.4 20  -0.476  0.6391 young 0.639137  79.5
```
# Effect size (Cohen's d) and 95% CI


``` r
library(effectsize)

effect_vs_zero <- data.frame()
effect_hf_lf   <- data.frame()

for (g in levels(benefit$group)) {

  one_group <- benefit_wide[benefit_wide$group == g, ]

  # benefit vs 0 (one-sample): d = mean / sd
  for (f in c("hf", "lf")) {
    x  <- one_group[[paste0(f, "_benefit_median")]]
    tt <- t.test(x, mu = 0)
    d  <- cohens_d(x, mu = 0, ci = 0.95)
    effect_vs_zero <- rbind(effect_vs_zero, data.frame(
      group = g, frequency = f, n = length(x),
      mean = mean(x), ci95_low = tt$conf.int[1], ci95_high = tt$conf.int[2],
      d = d$Cohens_d, d_ci95_low = d$CI_low, d_ci95_high = d$CI_high
    ))
  }

  # hf vs lf (paired): d_z = mean(hf - lf) / sd(hf - lf)
  diff <- one_group$hf_benefit_median - one_group$lf_benefit_median
  tt   <- t.test(diff, mu = 0)
  d    <- cohens_d(diff, mu = 0, ci = 0.95)
  effect_hf_lf <- rbind(effect_hf_lf, data.frame(
    group = g, contrast = "hf - lf", n = length(diff),
    mean_diff = mean(diff), ci95_low = tt$conf.int[1], ci95_high = tt$conf.int[2],
    d_z = d$Cohens_d, d_ci95_low = d$CI_low, d_ci95_high = d$CI_high
  ))
}

effect_vs_zero
```

```
##   group frequency  n     mean  ci95_low ci95_high        d d_ci95_low d_ci95_high
## 1   old        hf 21 557.9048 358.88456  756.9250 1.276027  0.6866228    1.847956
## 2   old        lf 21 315.4524 144.74156  486.1632 0.841143  0.3334535    1.333429
## 3 young        hf 21 111.2857  76.87232  145.6991 1.472004  0.8402018    2.086210
## 4 young        lf 21 119.5476  76.61491  162.4803 1.267505  0.6798768    1.837672
```

``` r
effect_hf_lf
```

```
##   group contrast  n  mean_diff ci95_low ci95_high        d_z d_ci95_low d_ci95_high
## 1   old  hf - lf 21 242.452381 142.0872 342.81754  1.0996147  0.5456778   1.6365489
## 2 young  hf - lf 21  -8.261905 -44.4575  27.93369 -0.1039014 -0.5315123   0.3262758
```


``` r
knitr::knit("1_group_ANOVA.rmd", "1_group_ANOVA.md")
```

```
## 
## 
## processing file: 1_group_ANOVA.rmd
```

```
## 1/18                   
## 2/18 [unnamed-chunk-19]
## 3/18                   
## 4/18 [unnamed-chunk-20]
## 5/18                   
## 6/18 [unnamed-chunk-21]
## 7/18                   
## 8/18 [unnamed-chunk-22]
## 9/18                   
## 10/18 [unnamed-chunk-23]
## 11/18                   
## 12/18 [unnamed-chunk-24]
## 13/18                   
## 14/18 [unnamed-chunk-25]
## 15/18                   
## 16/18 [unnamed-chunk-26]
## 17/18                   
## 18/18 [unnamed-chunk-27]
```

```
## output file: 1_group_ANOVA.md
```

```
## [1] "1_group_ANOVA.md"
```
